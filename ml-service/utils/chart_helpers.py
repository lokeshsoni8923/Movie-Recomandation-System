import io
import base64
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

DARK_BG = "#141414"
CARD_BG = "#1f1f1f"
ACCENT  = "#e50914"
TEXT    = "#ffffff"
GRID    = "#2a2a2a"


def fig_to_base64(fig: plt.Figure) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", facecolor=DARK_BG, dpi=120)
    buf.seek(0)
    encoded = base64.b64encode(buf.read()).decode("utf-8")
    plt.close(fig)
    return encoded


def apply_dark_style(ax: plt.Axes, title: str) -> None:
    ax.set_facecolor(CARD_BG)
    ax.set_title(title, color=TEXT, fontsize=13, pad=12)
    ax.tick_params(colors=TEXT, labelsize=9)
    ax.yaxis.label.set_color(TEXT)
    ax.xaxis.label.set_color(TEXT)
    ax.grid(axis="y", color=GRID, linewidth=0.5)
    for spine in ax.spines.values():
        spine.set_edgecolor(GRID)
