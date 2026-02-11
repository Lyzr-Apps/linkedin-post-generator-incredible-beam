'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'

// Agent configuration
const AGENT_ID = '698bf2547555c8747a892fc8'

// Sunset theme colors (CSS custom properties)
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--popover': '30 40% 96%',
  '--popover-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 10%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 40% 45%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '30 40% 98%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
} as React.CSSProperties

const TONE_OPTIONS = ['Professional', 'Casual', 'Inspirational', 'Thought-Leadership']

interface GeneratedPost {
  postText: string
  imageUrl: string
  characterCount: number
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [selectedTone, setSelectedTone] = useState('Professional')
  const [loading, setLoading] = useState(false)
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(null)
  const [imageError, setImageError] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)

  const parseAgentResponse = (rawText: string): GeneratedPost => {
    // Extract image URL using regex
    const imageUrlMatch = rawText.match(/https:\/\/url-shortner\.studio\.lyzr\.ai\/[a-zA-Z0-9]+/)
    const imageUrl = imageUrlMatch ? imageUrlMatch[0] : ''

    // Extract main post text (everything before "**Professional Image:**")
    const postTextMatch = rawText.split(/\*\*Professional Image:\*\*/i)
    let postText = postTextMatch[0] || rawText

    // Clean up the post text - remove leading/trailing whitespace and extra newlines
    postText = postText.replace(/^Here's.*?:\n+---\n+/s, '').replace(/\n+---\n*$/s, '').trim()

    const characterCount = postText.length

    return { postText, imageUrl, characterCount }
  }

  const handleGenerate = async () => {
    if (!topic.trim()) return

    setLoading(true)
    setGeneratedPost(null)
    setImageError(false)
    setCopySuccess(false)

    try {
      const message = `Create a LinkedIn post about: ${topic}\nTone: ${selectedTone}`
      const result = await callAIAgent(message, AGENT_ID)

      if (result?.success && result?.response?.raw_text) {
        const parsed = parseAgentResponse(result.response.raw_text)
        setGeneratedPost(parsed)
      }
    } catch (error) {
      console.error('Error generating post:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopyText = async () => {
    if (!generatedPost?.postText) return

    try {
      await navigator.clipboard.writeText(generatedPost.postText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleDownloadImage = () => {
    if (!generatedPost?.imageUrl) return

    const link = document.createElement('a')
    link.href = generatedPost.imageUrl
    link.download = 'linkedin-post-image.png'
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleRegenerate = () => {
    handleGenerate()
  }

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            LinkedIn Post Generator
          </h1>
          <p className="text-muted-foreground text-lg tracking-tight">
            Create engaging LinkedIn posts with AI-generated images in seconds
          </p>
        </div>

        {/* Input Section */}
        <Card className="mb-8 backdrop-blur-lg bg-card/75 border-border shadow-xl" style={{ borderRadius: '0.875rem' }}>
          <CardHeader>
            <CardTitle className="text-2xl font-semibold tracking-tight">What's your topic?</CardTitle>
            <CardDescription className="text-base">
              Share your idea and we'll craft a professional LinkedIn post with a custom image
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Topic Input */}
            <div>
              <label className="text-sm font-medium mb-2 block">Topic or Message</label>
              <Textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., How AI is transforming the future of work"
                className="min-h-[120px] resize-none bg-background border-input text-base"
                style={{ borderRadius: '0.875rem' }}
              />
              <p className="text-xs text-muted-foreground mt-2">
                {topic.length} characters
              </p>
            </div>

            {/* Tone Selector */}
            <div>
              <label className="text-sm font-medium mb-3 block">Tone</label>
              <div className="flex flex-wrap gap-2">
                {TONE_OPTIONS.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone)}
                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 tracking-tight ${
                      selectedTone === tone
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
                    style={{ borderRadius: '0.875rem' }}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={!topic.trim() || loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base py-6 shadow-lg shadow-primary/25 transition-all duration-200"
              style={{ borderRadius: '0.875rem' }}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating your post...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Generate Post
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Output Section */}
        {generatedPost && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Post Text Card */}
            <Card className="backdrop-blur-lg bg-card/75 border-border shadow-xl" style={{ borderRadius: '0.875rem' }}>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                <div className="flex-1">
                  <CardTitle className="text-xl font-semibold tracking-tight">Your LinkedIn Post</CardTitle>
                  <CardDescription className="text-sm mt-1">
                    {generatedPost.characterCount} characters
                  </CardDescription>
                </div>
                <Button
                  onClick={handleCopyText}
                  variant="outline"
                  size="sm"
                  className="ml-4"
                  style={{ borderRadius: '0.875rem' }}
                >
                  {copySuccess ? (
                    <>
                      <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copy Text
                    </>
                  )}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <div className="whitespace-pre-wrap text-foreground text-base leading-relaxed tracking-tight">
                    {generatedPost.postText}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Image Preview Card */}
            {generatedPost.imageUrl && (
              <Card className="backdrop-blur-lg bg-card/75 border-border shadow-xl" style={{ borderRadius: '0.875rem' }}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-semibold tracking-tight">Generated Image</CardTitle>
                    <CardDescription className="text-sm mt-1">
                      Professional visual for your post
                    </CardDescription>
                  </div>
                  <Button
                    onClick={handleDownloadImage}
                    variant="outline"
                    size="sm"
                    className="ml-4"
                    style={{ borderRadius: '0.875rem' }}
                  >
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download
                  </Button>
                </CardHeader>
                <CardContent>
                  {!imageError ? (
                    <div className="rounded-lg overflow-hidden border border-border bg-muted/30" style={{ borderRadius: '0.875rem' }}>
                      <img
                        src={generatedPost.imageUrl}
                        alt="Generated LinkedIn post image"
                        className="w-full h-auto object-contain max-h-[500px]"
                        onError={() => setImageError(true)}
                      />
                    </div>
                  ) : (
                    <div className="rounded-lg border border-border bg-muted/30 p-8 text-center" style={{ borderRadius: '0.875rem' }}>
                      <p className="text-muted-foreground">Image failed to load</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Regenerate Button */}
            <div className="flex justify-center pt-4">
              <Button
                onClick={handleRegenerate}
                variant="outline"
                className="px-6 py-5 font-medium shadow-md hover:shadow-lg transition-all duration-200"
                style={{ borderRadius: '0.875rem' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Regenerate Post
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Agent Status */}
        <Card className="mt-12 backdrop-blur-lg bg-card/50 border-border/50" style={{ borderRadius: '0.875rem' }}>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${loading ? 'bg-accent animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-sm font-medium">LinkedIn Post Generator Agent</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  AI-Powered
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                {loading ? 'Generating...' : 'Ready'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
