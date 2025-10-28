#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Python Theme Torture Test
Purpose: Exercise as many Python tokens & syntax forms as possible for theme validation.
Save as: theme_tester.py

Sections: literals, f-strings, typing, dataclasses, enums, descriptors,
context managers, async/await, pattern matching, comprehensions,
exceptions, decorators, properties, metaclasses, logging, pathlib, regex.
"""

from __future__ import annotations

# ===================== Imports & Aliases =====================
import abc
import asyncio
import contextlib
import dataclasses as dc
import enum
import functools
import inspect
import itertools as it
import json
import logging
import math
import os
import pathlib as pl
import random
import re
import sys
import textwrap
import time
from collections import Counter, deque, namedtuple
from contextlib import asynccontextmanager, contextmanager, suppress
from dataclasses import dataclass, field
from functools import cached_property, lru_cache, partial
from pathlib import Path
from typing import (
    Any,
    Annotated,
    Callable,
    ClassVar,
    Concatenate,
    Dict,
    Final,
    Generator,
    Generic,
    Iterable,
    Iterator,
    List,
    Literal,
    Mapping,
    MutableMapping,
    NewType,
    Optional,
    ParamSpec,
    Protocol,
    Sequence,
    Tuple,
    Type,
    TypedDict,
    TypeVar,
    Union,
    overload,
)

__all__ = [
    "Point",
    "Color",
    "User",
    "Service",
    "area",
    "match_demo",
]

# ===================== Literals & Strings =====================
INTEGER: int = 42
FLOAT: float = 3.14159
BIG: int = 123_456_789_012_345_678_901
COMPLEX: complex = 1 + 2j
BOOL: bool = True
NONE: None | int = None

UNICODE: str = "zażółć gęślą jaźń — π≈3.14"
RAW: str = r"C:\\path\\to\\file\\name\nnot_escaped"
BYTES: bytes = b"\xDE\xAD\xBE\xEF"

name = "Ada"
lang = "Python"
FSTR = f"Hello {name.upper()} from {lang}! 2+2={2+2}"
FMT = "{greeting}, {who}!".format(greeting="Hi", who="there")
MULTI = (
    """
    Triple-quoted string
    with indentation and formatting.
    {can_format}
    """
    .format(can_format="✔")
    .strip()
)

# ===================== Type Hints =====================
T = TypeVar("T")
K = TypeVar("K")
V = TypeVar("V")
P = ParamSpec("P")
JsonObj = Dict[str, Any]
UserId = NewType("UserId", int)

class SupportsLen(Protocol):
    def __len__(self) -> int: ...

class Config(TypedDict, total=False):
    debug: bool
    retries: int

OptStr = Optional[str]
Num = Union[int, float]

# Annotated example with metadata (unused, for highlight)
Port = Annotated[int, "port"]

# ===================== Decorators & Overloads =====================
def deco(tag: str) -> Callable[[Callable[P, T]], Callable[P, T]]:
    def _wrap(fn: Callable[P, T]) -> Callable[P, T]:
        @functools.wraps(fn)
        def inner(*args: P.args, **kwargs: P.kwargs) -> T:
            logging.debug("[%s] %s", tag, fn.__name__)
            return fn(*args, **kwargs)
        return inner
    return _wrap

@overload
def identity(x: int) -> int: ...
@overload
def identity(x: str) -> str: ...
@deco("id")
def identity(x: T) -> T:
    return x

# ===================== Dataclasses & Enums =====================
class Color(enum.Enum):
    RED = enum.auto()
    GREEN = enum.auto()
    BLUE = enum.auto()

@dataclass(slots=True, frozen=True)
class Point:
    x: float
    y: float

    def __iter__(self) -> Iterator[float]:
        yield from (self.x, self.y)

@dataclass
class User:
    id: UserId
    name: str
    tags: list[str] = field(default_factory=list)
    _secret: str = field(default="", repr=False)
    KIND: ClassVar[str] = "user"

    @property
    def is_admin(self) -> bool:
        return "admin" in self.tags

    @cached_property
    def initials(self) -> str:
        return "".join(p[0].upper() for p in self.name.split())

# ===================== Descriptors & Metaclasses =====================
class NonNegative:
    def __set_name__(self, owner: type, name: str) -> None:
        self.private = f"_{name}"

    def __get__(self, obj: Any, owner: type | None = None) -> Any:
        return getattr(obj, self.private) if obj is not None else self

    def __set__(self, obj: Any, value: Num) -> None:
        if value < 0: raise ValueError("must be non-negative")
        setattr(obj, self.private, value)

class Meta(type):
    def __new__(mcls, name, bases, ns):
        ns.setdefault("created_at", time.time())
        return super().__new__(mcls, name, bases, ns)

class Service(metaclass=Meta):
    retries = NonNegative()

    def __init__(self, retries: int = 3):
        self.retries = retries

    def __repr__(self) -> str:
        return f"Service(retries={self.retries})"

# ===================== Context Managers =====================
@contextmanager
def timer(name: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        dur = (time.perf_counter() - start) * 1000
        logging.info("%s took %.2f ms", name, dur)

@asynccontextmanager
async def aopen_dummy():
    yield "data"

# ===================== Generators & Itertools =====================
def squares(n: int) -> Iterator[int]:
    for i in range(n):
        yield i * i

def chain_demo(*iters: Iterable[T]) -> list[T]:
    return list(it.chain.from_iterable(iters))

# ===================== Async/Await & Tasks =====================
async def fetch(url: str, /, *, timeout: float = 1.0) -> JsonObj:
    await asyncio.sleep(0.01)
    return {"url": url, "ok": True, "timeout": timeout}

async def crawl(urls: Sequence[str]) -> list[JsonObj]:
    results: list[JsonObj] = []
    async with aopen_dummy() as _:
        tasks = [asyncio.create_task(fetch(u)) for u in urls]
        for t in asyncio.as_completed(tasks):
            results.append(await t)
    return results

# ===================== Pattern Matching (PEP 634) =====================

def area(shape: Any) -> float:
    match shape:
        case {"kind": "circle", "radius": r} if r >= 0:
            return math.pi * r * r
        case {"kind": "square", "size": s}:
            return s * s
        case Point(x, y):  # class pattern
            return math.hypot(x, y)
        case [a, b, *rest]:
            return sum((a, b, *rest))
        case _:
            return float("nan")

# ===================== Exceptions =====================
class AppError(RuntimeError):
    pass

class NotFound(AppError):
    pass

# ===================== Comprehensions & Walrus =====================
DEF_PALETTE: dict[str, str] = {k: v for k, v in {"primary": "#3366ff", "danger": "#ff3366"}.items()}
nums = [random.randint(0, 10) for _ in range(5)]
even_squares = {n: (sq := n * n) for n in nums if (n % 2 == 0)}

# ===================== Regex, JSON, Pathlib =====================
EMAIL_RE = re.compile(r"(?P<user>[\w.+-]+)@(?P<host>[\w.-]+)\.(?P<tld>[a-z]{2,})", re.I)

def parse_email(s: str) -> dict[str, str] | None:
    if m := EMAIL_RE.fullmatch(s):
        return m.groupdict()
    return None

DATA_DIR = Path(__file__).with_suffix("")

# ===================== Functions: params, defaults, kw-only, pos-only =====================

def clamp(x: float, /, low: float = 0.0, high: float = 1.0, *, closed: bool = True) -> float:
    """Clamp x into [low, high] or (low, high) if closed=False.

    Args:
        x: value
        low: lower bound
        high: upper bound
        closed: if False, nudges endpoints inward
    """
    if not closed:
        low, high = math.nextafter(low, math.inf), math.nextafter(high, -math.inf)
    return max(low, min(high, x))

# ===================== Logging Setup =====================
logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(message)s")
logger = logging.getLogger(__name__)

# ===================== Module-level __getattr__ (lazy attr) =====================

def __getattr__(name: str) -> Any:  # for highlighting only
    if name == "__version__":
        return "0.1.0"
    raise AttributeError(name)

# ===================== Main demo =====================

def match_demo() -> tuple[float, float, float]:
    return (
        area({"kind": "circle", "radius": 2}),
        area({"kind": "square", "size": 3}),
        area(Point(3, 4)),
    )

class Repo(Generic[T]):
    def __init__(self) -> None:
        self._data: dict[str, T] = {}

    def add(self, key: str, value: T) -> None:
        self._data[key] = value

    def get(self, key: str, default: T | None = None) -> T | None:
        return self._data.get(key, default)

# Descriptor usage example
class Account:
    balance = NonNegative()

    def __init__(self, balance: Num = 0) -> None:
        self.balance = balance

    def deposit(self, amount: Num) -> None:
        self.balance += amount

# Context manager usage
@contextmanager
def open_dummy() -> Iterator[str]:
    yield "dummy"

# ===================== if __name__ guard =====================
if __name__ == "__main__":
    with timer("demo"):
        logger.info("FSTR: %s", FSTR)
        logger.info("email parse: %s", parse_email("user@example.com"))
        repo: Repo[User] = Repo()
        repo.add("1", User(UserId(1), "Ada Lovelace", ["admin"]))
        print(identity(123), identity("abc"))
        print("area demos:", *match_demo())
        with suppress(Exception):
            acc = Account(10)
            acc.deposit(5)
            print(acc)
        # Async demo
        urls = [f"https://example.com/{i}" for i in range(3)]
        asyncio.run(crawl(urls))
