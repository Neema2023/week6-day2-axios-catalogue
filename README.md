# Week 6, Day 2: Product Catalogue with Axios

## Run
    npm install
    npm install axios
    npm run dev

## Features
Product grid, loading skeleton, error message, category filter, search with
request cancelling, load more, and product details in a dialog.

## Reflection
Shorter with Axios than with fetch:
1. No `response.json()`: the parsed body is already in `data`.
2. No `response.ok` check: 404 and 500 errors reject automatically.
3. Query strings: I pass a `params` object instead of building the URL.

Still handled myself: showing loading and error states on the page.

## Author
ZANINKA Neema
