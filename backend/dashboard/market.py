import json
import math
from urllib.request import urlopen

from django.core.cache import cache
from rest_framework.decorators import api_view
from rest_framework.response import Response


MARKETS = {
    "XXBTZUSD": "BTC", "XETHZUSD": "ETH", "USDTUSD": "USDT",
    "USDCUSD": "USDC", "XXRPZUSD": "XRP", "SOLUSD": "SOL", "XXDGZUSD": "DOGE",
}
FEED = "https://api.kraken.com/0/public/Ticker?pair=XBTUSD,ETHUSD,USDTUSD,USDCUSD,XRPUSD,SOLUSD,XDGUSD"


def fetch_quotes():
    with urlopen(FEED, timeout=4) as response:
        feed = json.load(response)
    quotes = []
    for pair, item in feed.get("result", {}).items():
        if pair not in MARKETS:
            continue
        price, opening_price = float(item["c"][0]), float(item["o"])
        if not all(math.isfinite(number) and number > 0 for number in (price, opening_price)):
            continue
        quotes.append({"coin": MARKETS[pair], "price": price,
                       "change": (price / opening_price - 1) * 100})
    return quotes


@api_view(["GET"])
def market_quotes(request):
    quotes = cache.get("dashboard-market-quotes")
    if quotes is None:
        try:
            quotes = fetch_quotes()
        except (OSError, ValueError, KeyError, IndexError, TypeError):
            quotes = []
        cache.set("dashboard-market-quotes", quotes, timeout=60 if quotes else 20)
    return Response({"quotes": quotes})
