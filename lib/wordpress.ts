interface WordPressPost {
  id: string
  title: string
  excerpt: string
  content: string
  slug: string
  date: string
  modified: string
  author: {
    node: {
      name: string
      avatar: {
        url: string
      }
    }
  }
  featuredImage: {
    node: {
      sourceUrl: string
      altText: string
    }
  } | null
  categories: {
    nodes: Array<{
      name: string
      slug: string
    }>
  }
}

interface WordPressResponse {
  data: {
    posts: {
      nodes: WordPressPost[]
      pageInfo: {
        hasNextPage: boolean
        hasPreviousPage: boolean
        startCursor: string
        endCursor: string
      }
    }
  }
}

interface WordPressSinglePostResponse {
  data: {
    post: WordPressPost | null
  }
}

const WORDPRESS_GRAPHQL_URL = 'https://blog.bringback.pro/graphql'

// GraphQL query to fetch all posts
const GET_POSTS_QUERY = `
  query GetPosts($first: Int, $after: String) {
    posts(first: $first, after: $after, where: { status: PUBLISH }) {
      nodes {
        id
        title
        excerpt
        content
        slug
        date
        modified
        author {
          node {
            name
            avatar {
              url
            }
          }
        }
        featuredImage {
          node {
            sourceUrl
            altText
          }
        }
        categories {
          nodes {
            name
            slug
          }
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`

// GraphQL query to fetch a single post by slug
const GET_POST_BY_SLUG_QUERY = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      id
      title
      content
      excerpt
      slug
      date
      modified
      author {
        node {
          name
          avatar {
            url
          }
        }
      }
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      categories {
        nodes {
          name
          slug
        }
      }
    }
  }
`

// GraphQL query to get all post slugs for static generation
const GET_ALL_SLUGS_QUERY = `
  query GetAllSlugs {
    posts(first: 1000, where: { status: PUBLISH }) {
      nodes {
        slug
      }
    }
  }
`

// Helper function to make GraphQL requests
async function fetchGraphQL(query: string, variables: Record<string, any> = {}, retries: number = 3) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

  try {
    const response = await fetch(WORDPRESS_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
      signal: controller.signal,
      next: {
        revalidate: 300, // Revalidate every 5 minutes
      },
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      // WordPress answers 500 when the build asks for many pages at once (3 Dec 2026): worth asking again.
      const error = new Error(`HTTP error! status: ${response.status}`) as Error & { retryable?: boolean }
      error.retryable = response.status >= 500 || response.status === 429
      throw error
    }

    const json = await response.json()
    
    if (json.errors) {
      throw new Error('GraphQL query failed')
    }

    return json
  } catch (error) {
    clearTimeout(timeoutId)
    
    // Retry network errors and an overloaded WordPress, waiting a little longer each time (1, 2, then 3 seconds).
    const retryable =
      error instanceof TypeError || (error as Error).name === 'AbortError' || (error as { retryable?: boolean }).retryable === true
    if (retries > 0 && retryable) {
      await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)))
      return fetchGraphQL(query, variables, retries - 1)
    }
    
    throw error
  }
}

// Fetch all published posts
export async function getAllPosts(first: number = 10, after?: string): Promise<{
  posts: WordPressPost[]
  pageInfo: {
    hasNextPage: boolean
    hasPreviousPage: boolean
    startCursor: string
    endCursor: string
  }
}> {
  try {
    const response: WordPressResponse = await fetchGraphQL(GET_POSTS_QUERY, {
      first,
      after,
    })

    return {
      posts: response.data.posts.nodes,
      pageInfo: response.data.posts.pageInfo,
    }
  } catch (error) {
    console.warn('Failed to fetch posts from WordPress, using fallback data:', error)
    
    // Import fallback data dynamically to avoid circular dependencies
    const { fallbackBlogPosts } = await import('./fallback-data')
    
    return {  
      posts: fallbackBlogPosts.slice(0, first),
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: '',
        endCursor: ''
      }
    }
  }
}

// Fetch a single post by slug
export async function getPostBySlug(slug: string): Promise<WordPressPost | null> {
  const response: WordPressSinglePostResponse = await fetchGraphQL(GET_POST_BY_SLUG_QUERY, {
    slug,
  })

  return response.data.post
}

const GET_SITEMAP_POSTS_QUERY = `
  query GetSitemapPosts {
    posts(first: 1000, where: { status: PUBLISH }) {
      nodes {
        slug
        modifiedGmt
      }
    }
  }
`

/**
 * Slugs plus their real last-modified time, for the sitemap. WordPress
 * `modifiedGmt` has no timezone suffix, so "Z" is appended to read it as UTC.
 */
export async function getSitemapPosts(): Promise<{ slug: string; lastModified: Date | undefined }[]> {
  const response = await fetchGraphQL(GET_SITEMAP_POSTS_QUERY)
  return response.data.posts.nodes.map((post: { slug: string; modifiedGmt: string | null }) => {
    const lastModified = post.modifiedGmt ? new Date(`${post.modifiedGmt}Z`) : undefined
    return {
      slug: post.slug,
      lastModified: lastModified && !Number.isNaN(lastModified.getTime()) ? lastModified : undefined,
    }
  })
}

// Get all post slugs for static generation
export async function getAllPostSlugs(): Promise<string[]> {
  const response = await fetchGraphQL(GET_ALL_SLUGS_QUERY)
  return response.data.posts.nodes.map((post: { slug: string }) => post.slug)
}

// Helper function to format WordPress date
export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Helper function to calculate reading time
export function calculateReadingTime(content: string): string {
  if (!content) return '1 min read'
  const wordsPerMinute = 200
  const textContent = content.replace(/<[^>]*>/g, '') // Strip HTML tags
  const wordCount = textContent.split(/\s+/).length
  const readingTime = Math.ceil(wordCount / wordsPerMinute)
  return `${readingTime} min read`
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  ndash: "–",
  mdash: "—",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
}

/** Decode the HTML entities WordPress emits (&hellip;, &#8217;, &#x2019;, …). */
export function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1] === "x" || entity[1] === "X"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : match
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match
  })
}

/**
 * Turn a WordPress excerpt (rendered HTML such as "<p>Text [&hellip;]</p>")
 * into a plain-text meta description: tags stripped, entities decoded, the
 * trailing "[…]" removed, and cut at a word boundary to fit a search snippet.
 */
export function toMetaDescription(html: string, maxLength: number = 155): string {
  if (!html) return ""
  const text = decodeHtmlEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s*\[(…|\.\.\.)\]\s*$/, "")
    .replace(/\s+/g, " ")
    .trim()
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength - 1)
  const lastSpace = cut.lastIndexOf(" ")
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, "")}…`
}

// Helper function to extract excerpt from content if not provided
export function extractExcerpt(content: string, length: number = 160): string {
  if (!content) return ''
  const textContent = content.replace(/<[^>]*>/g, '') // Strip HTML tags
  return textContent.length > length 
    ? textContent.substring(0, length).trim() + '...'
    : textContent
}

export type { WordPressPost }