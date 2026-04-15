import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from utils.chart_helpers import fig_to_base64, apply_dark_style, ACCENT

# ---------------------------------------------------------------------------
# In production, replace these with real DB aggregation queries
# ---------------------------------------------------------------------------
GENRE_DATA = {
    "Action": 340, "Sci-Fi": 280, "Drama": 210,
    "Thriller": 190, "Comedy": 150, "Horror": 110, "Romance": 90,
}

ENGAGEMENT_DATA = {
    "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    "views":  [1200, 1850, 2100, 1750, 2600, 3100],
}

RATING_DATA = {
    "labels": ["1★", "2★", "3★", "4★", "5★"],
    "counts": [45, 80, 210, 380, 290],
}


def genre_chart() -> str:
    fig, ax = plt.subplots(figsize=(7, 4))
    fig.patch.set_facecolor("#141414")
    genres, counts = list(GENRE_DATA.keys()), list(GENRE_DATA.values())
    bars = ax.bar(genres, counts, color=ACCENT, width=0.6)
    ax.bar_label(bars, fmt="%d", color="#ffffff", fontsize=8, padding=3)
    apply_dark_style(ax, "Most Watched Genres")
    return fig_to_base64(fig)


def engagement_chart() -> str:
    fig, ax = plt.subplots(figsize=(7, 4))
    fig.patch.set_facecolor("#141414")
    months = ENGAGEMENT_DATA["months"]
    views  = ENGAGEMENT_DATA["views"]
    ax.plot(months, views, color=ACCENT, linewidth=2.5, marker="o", markersize=6)
    ax.fill_between(months, views, alpha=0.12, color=ACCENT)
    apply_dark_style(ax, "User Engagement Trend")
    ax.set_ylabel("Total Views", color="#ffffff")
    return fig_to_base64(fig)


def rating_distribution_chart() -> str:
    fig, ax = plt.subplots(figsize=(6, 4))
    fig.patch.set_facecolor("#141414")
    labels = RATING_DATA["labels"]
    counts = RATING_DATA["counts"]
    colors = ["#ff4444", "#ff8800", "#ffcc00", "#88cc00", "#00cc44"]
    bars = ax.bar(labels, counts, color=colors, width=0.5)
    ax.bar_label(bars, fmt="%d", color="#ffffff", fontsize=8, padding=3)
    apply_dark_style(ax, "Rating Distribution")
    return fig_to_base64(fig)


def get_all_charts() -> dict:
    return {
        "genre_chart":       genre_chart(),
        "engagement_chart":  engagement_chart(),
        "rating_chart":      rating_distribution_chart(),
    }
