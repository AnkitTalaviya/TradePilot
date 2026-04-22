from sqlalchemy import select

from app.db.session import SessionFactory, engine
from app.models import Base, PaperAccount, Watchlist, WatchlistItem

DEFAULT_WATCHLIST_SYMBOLS = ("NVDA", "AMD", "PLTR")
DEFAULT_PAPER_ACCOUNT_NAME = "Primary Paper Account"
DEFAULT_WATCHLIST_NAME = "Default Watchlist"
DEFAULT_STARTING_CASH = 100_000.0


async def initialize_database() -> None:
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)

    async with SessionFactory() as session:
        changed = False

        account = (
            (await session.execute(select(PaperAccount).order_by(PaperAccount.created_at.asc())))
            .scalars()
            .first()
        )

        if account is None:
            session.add(
                PaperAccount(
                    name=DEFAULT_PAPER_ACCOUNT_NAME,
                    starting_cash=DEFAULT_STARTING_CASH,
                    cash_balance=DEFAULT_STARTING_CASH,
                )
            )
            changed = True

        watchlists = (
            (await session.execute(select(Watchlist).order_by(Watchlist.created_at.asc())))
            .scalars()
            .all()
        )

        if not watchlists:
            watchlist = Watchlist(name=DEFAULT_WATCHLIST_NAME, is_default=True)
            watchlist.items.extend(
                WatchlistItem(symbol=symbol, note="Seeded default watchlist symbol.")
                for symbol in DEFAULT_WATCHLIST_SYMBOLS
            )
            session.add(watchlist)
            changed = True
        elif not any(item.is_default for item in watchlists):
            watchlists[0].is_default = True
            changed = True

        if changed:
            await session.commit()
