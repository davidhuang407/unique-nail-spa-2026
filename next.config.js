/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    const privateHeaders = [
      { key: 'Cache-Control', value: 'private, no-store' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
    ]
    return ['/book/:token', '/owner/:path*', '/api/appointments/:path*'].map((source) => ({
      source,
      headers: privateHeaders,
    }))
  },
}

module.exports = nextConfig
