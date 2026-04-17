from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import List, Optional
import feedparser
import datetime
import time
import re

router = APIRouter(tags=["news"])

class NewsResponse(BaseModel):
    id: int
    title: str
    summary: str
    source: str
    url: str
    published: str
    relevance_score: float

articles_db = []

def generate_summary(text: str, max_sentences: int = 5) -> str:
    """Generate a better summary by extracting sentences"""
    if not text:
        return "No summary available"
    
    # Clean up HTML tags
    clean_text = re.sub(r'<[^>]+>', '', text)
    clean_text = re.sub(r'\s+', ' ', clean_text).strip()
    
    # Split into sentences
    sentences = [s.strip() for s in re.split(r'[.!?]+', clean_text) if s.strip() and len(s.strip()) > 10]
    
    # Take first max_sentences sentences
    summary = '. '.join(sentences[:max_sentences])
    if summary and not summary.endswith('.'):
        summary += '.'
    
    return summary if summary else clean_text[:150]

@router.get("/feed", response_model=List[NewsResponse])
async def get_news_feed(
    keywords: Optional[str] = Query(None, description="Comma-separated keywords to filter news"),
    max_results: int = Query(10, ge=1, le=50),
):
    """Get news feed with optional keyword filtering."""
    try:
        feeds = [
            "http://feeds.bbci.co.uk/news/rss.xml",
            "http://rss.cnn.com/rss/edition.rss",
            "http://feeds.reuters.com/reuters/topNews",
        ]

        keyword_list = [k.strip().lower() for k in keywords.split(",")] if keywords else []
        articles = []

        for feed_url in feeds:
            try:
                feed = feedparser.parse(feed_url)
                for entry in feed.entries[:8]:
                    relevance = 0.5
                    title_lower = getattr(entry, 'title', '').lower()
                    summary_raw = getattr(entry, 'summary', '')
                    content_lower = summary_raw.lower()

                    if keyword_list:
                        for keyword in keyword_list:
                            if keyword and (keyword in title_lower or keyword in content_lower):
                                relevance += 0.2

                    published = getattr(entry, 'published_parsed', None)
                    if published:
                        published_dt = datetime.datetime(*published[:6])
                    else:
                        published_dt = datetime.datetime.now()

                    published_str = published_dt.isoformat()
                    
                    # Generate better summary (3-5 sentences)
                    summary = generate_summary(summary_raw, max_sentences=5)
                    
                    article_data = {
                        "id": len(articles_db) + len(articles) + 1,
                        "title": getattr(entry, 'title', 'Untitled'),
                        "summary": summary,
                        "source": feed.feed.title if hasattr(feed.feed, 'title') else 'News',
                        "url": getattr(entry, 'link', ''),
                        "published": published_str,
                        "relevance_score": min(1.0, relevance),
                    }

                    if not any(a["url"] == article_data["url"] for a in articles_db):
                        articles_db.append(article_data)
                    articles.append(article_data)
            except Exception as e:
                print(f"Error parsing feed {feed_url}: {e}")
                continue

        articles.sort(key=lambda x: x["published"], reverse=True)
        return articles[:max_results]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch news: {str(e)}")

@router.get("/articles", response_model=List[NewsResponse])
async def get_stored_articles(skip: int = 0, limit: int = 50):
    """Get stored news articles"""
    return articles_db[skip:skip+limit]