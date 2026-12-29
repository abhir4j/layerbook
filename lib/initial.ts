import type {Entry,Lesson} from './models'
function lesson(title:string,body:string,link=''):Lesson{
 return {id:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),title,body,link,files:[]}
}
function book(id:string,title:string,summary:string,kind:Entry['kind'],topic:string,level:Entry['level'],minutes:number,cover:Entry['cover'],lessons:Lesson[],rank:number):Entry{
 return {id,title,summary,kind,topic,level,minutes,cover,lessons,status:'published',updated:rank,featured:id==='node-api',custom:null}
}
export const initial:Entry[]=[
 {"id":"d4ebc0f1-11e2-4731-8b63-b7ecdc6f7683","title":"JavaScript Course","summary":"JavaScript","kind":"Course","topic":"Chai aur JavaScript","level":"Beginner","minutes":1,"cover":"computer","custom":null,"lessons":[{"id":"e0f6867f-bcd8-4f86-86a2-ee51c3c98c66","title":"JS #1","body":"JS","link":"https://youtu.be/LzMnsfqjzkA","files":[]}],"status":"published","updated":1798546102839,"featured":false},
 book('node-api','Backend development with Node.js','Build a working API from scratch, from your first HTTP request to automated tests.','Course','Backend','Beginner',45,'computer',[
 lesson('Start a local web server',`A web server listens for requests and sends back responses. We’ll build one for a tiny reading list, using only the HTTP module built into Node.js.

## Your first response

Install a recent Node.js release. Create a folder called reading-list and save this as server.mjs inside it.

~~~js
import { createServer } from 'node:http'

const server = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify({ message: 'Hello, reader' }))
})
server.listen(3000, '127.0.0.1')
~~~

Run node server.mjs in that folder. Visit http://127.0.0.1:3000 in your browser. The callback runs once for each request. The response body is a string of JSON, and the header tells the browser how to interpret it.

## Try it

Visit /books and /anything. Why do they look the same? The handler does not look at the URL yet. Stop the server with Ctrl+C before editing.`,'https://nodejs.org/api/http.html'),
 lesson('Give each route a purpose',`A route combines a method and a path. Keep the list in a second file called library.mjs so you can test your logic without opening a network connection.

~~~js
const books = [
  { id: 1, title: 'The Moonstone' },
  { id: 2, title: 'Frankenstein' }
]

export function lookup(path) {
  if (path === '/books') return [200, books]
  return [404, { error: 'Not found' }]
}
~~~

Replace server.mjs with this version.

~~~js
import { createServer } from 'node:http'
import { lookup } from './library.mjs'

createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const [status, data] = req.method === 'GET'
    ? lookup(url.pathname)
    : [405, { error: 'Use GET' }]
  if (status === 405) res.setHeader('Allow', 'GET')
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}).listen(3000, '127.0.0.1')
~~~

## Check your result

Restart the server. /books returns two objects, while /unknown returns an error with status 404. Look at the Network panel in your browser to confirm both status codes.`),
 lesson('Read a single record',`We need a URL for one book. A request to /books/2 should return one object, while /books/42 should return a useful error.

## Replace lookup in library.mjs

~~~js
export function lookup(path) {
  if (path === '/books') return [200, books]
  const parts = path.split('/')
  if (parts.length === 3 && parts[1] === 'books') {
    if (!/^[1-9][0-9]*$/.test(parts[2])) {
      return [400, { error: 'Expected a positive ID' }]
    }
    const book = books.find(b => b.id === Number(parts[2]))
    if (book) return [200, book]
  }
  return [404, { error: 'Not found' }]
}
~~~

## Predict before running

Write down the results of /books/hello, /books/2 and /books/42. Restart the server to check. A malformed ID gives 400. A well-formed ID can still point to a missing book and return 404.`),
 lesson('Protect behavior with tests',`Place a file named library.test.mjs next to library.mjs. Call the same function your HTTP handler calls.

~~~js
import test from 'node:test'
import assert from 'node:assert/strict'
import { lookup } from './library.mjs'

test('lists both books', () => {
  assert.equal(lookup('/books')[1].length, 2)
})

test('returns the expected title', () => {
  assert.equal(lookup('/books/2')[1].title, 'Frankenstein')
})

test('distinguishes invalid and missing IDs', () => {
  assert.equal(lookup('/books/x')[0], 400)
  assert.equal(lookup('/books/99')[0], 404)
})
~~~

Run node --test library.test.mjs. Change the expected title temporarily and see which test fails. Restore the title before continuing.

These are unit tests. They cover the lookup function but leave method checks, headers and serialization to be checked separately.`,'https://nodejs.org/api/test.html'),
 lesson('Ship a small, usable API',`A project is easier to review when someone can run it from a clean folder. Create a README that explains why the API exists, which version of Node you used and how to start it.

## Document the contract

~~~text
GET /books         200   Array of books
GET /books/1       200   One book
GET /books/nope    400   Invalid ID
GET /books/99      404   No matching book
~~~

## Final challenge

Add a third book and update the list test. Write a new test for /books/3 before changing the data. Run the suite and repeat your browser checks.

## Extension

Add a search field with URLSearchParams. Decide what an empty search means and test both a matching and a missing title. Explain in your README that the list lives in memory and is read-only.`)
 ],1),
 book('sql','SQL for beginners','Use a tiny bookstore to practice filtering, grouping and joining data.','Course','Databases','Beginner',30,'data',[
 lesson('Create the bookstore',`Open an empty SQLite database in your preferred editor. A row represents one book. The primary key gives that row a stable identity.

~~~sql
CREATE TABLE books (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  price INTEGER NOT NULL
);
INSERT INTO books VALUES
  (1, 'North', 120),
  (2, 'East', 180),
  (3, 'West', 150);
SELECT title, price FROM books;
~~~

## Check yourself

You should see three rows. Try to insert a fourth book with id 2. SQLite rejects the duplicate key, even when the title is different.`,'https://www.sqlite.org/lang_select.html'),
 lesson('Filter and sort',`A WHERE clause filters individual rows. ORDER BY controls the output order.

~~~sql
SELECT title, price
FROM books
WHERE price <= 150
ORDER BY price DESC, title ASC;
~~~

## Expected result

West comes first at 150, followed by North at 120. The second sort field gives a predictable tie-breaker when prices match.

## Exercise

Show only the cheapest book. Remove the filter, sort price in ascending order and add LIMIT 1. Check that North is returned.`),
 lesson('Join orders to books',`Orders refer to books by id. A left join retains books without orders, which matters if you want to see unsold inventory.

~~~sql
CREATE TABLE orders (book_id INTEGER, quantity INTEGER);
INSERT INTO orders VALUES (1, 2), (1, 1), (3, 4);
SELECT b.title, COALESCE(SUM(o.quantity), 0) AS units
FROM books AS b
LEFT JOIN orders AS o ON o.book_id = b.id
GROUP BY b.id, b.title
ORDER BY units DESC;
~~~

West has four units, North has three and East has zero. Replace LEFT JOIN with INNER JOIN and compare the output. Why does East disappear? There is no matching order for its id.

## Challenge

Calculate revenue per title by multiplying each quantity by its price before summing it. The combined revenue should be 960.`)
 ],9),
 book('git','Git branching, explained','Make a change on a branch and bring it back into your main project.','Tutorial','Developer tools','Beginner',12,'branch',[
 lesson('One change, two branches',`Use a fresh practice folder with Git installed. A branch is a movable name pointing at a commit. Making a new branch leaves your original branch where it was.

## Create a starting point

~~~sh
git init -b main
echo "Reading list" > notes.txt
git add notes.txt
git commit -m "Start reading list"
~~~

If Git asks for an identity, configure your Git name and email for this practice repository before committing.

## Work separately

~~~sh
git switch -c add-book
echo "North" >> notes.txt
git diff
git add notes.txt
git commit -m "Add North"
git switch main
~~~

Open notes.txt. North is absent because main still points at your first commit.

## Bring the change back

~~~sh
git merge --ff-only add-book
git log --oneline --graph --all
~~~

Here a fast-forward is possible because main has no independent changes. The branch name advances to the newer commit. Verify that the file now includes North.`,'https://git-scm.com/docs/git-switch')
 ],8),
 book('http','HTTP status code cheat sheet','A compact reference to common responses and what to check next.','Resource','Backend','Beginner',5,'paper',[
 lesson('HTTP status codes',`## Successful requests
200 OK — The request succeeded. Inspect the returned representation.
201 Created — A new resource was created. Check for a Location header.
204 No Content — Success with no response body. Skip JSON parsing.

## Redirects and caching
301 Moved Permanently — Update the saved URL.
304 Not Modified — Use the cached representation.
307 Temporary Redirect — Follow the new location with the same method.

## Request problems
400 Bad Request — Check the request syntax and payload.
401 Unauthorized — Authentication is missing or invalid.
403 Forbidden — The server refuses this action.
404 Not Found — Verify the path and the record ID.
409 Conflict — Fetch the current version before retrying an edit.
429 Too Many Requests — Pause and follow Retry-After if supplied.

## Server problems
500 Internal Server Error — Record the request ID and inspect the logs.
502 Bad Gateway — A gateway received an invalid upstream response.
503 Service Unavailable — The service may be temporarily overloaded.
504 Gateway Timeout — The upstream response did not arrive in time.

## Practical rule
Before retrying any write, check whether the original operation might already have succeeded.`,'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status')
 ],7),
 book('python','Build a word counter in Python','Turn a paragraph into a ranked list of words using the standard library.','Tutorial','Python','Beginner',15,'python',[
 lesson('Group and count words',`Create words.py and start with a string small enough to count by hand. The Counter class records a frequency for each key.

~~~python
from collections import Counter
import re

def top_words(text, limit=3):
    words = re.findall(r"[a-z]+", text.lower())
    return Counter(words).most_common(limit)

print(top_words("Code, read, code. Build and read!"))
assert top_words("") == []
assert top_words("A a A") == [("a", 3)]
~~~

## Check the assumptions

The expression matches only English letters a through z. For text in other languages you would need a different tokenizer. Try adding a word with an accent and inspect the result.

## Extend it

Read a UTF-8 text file with pathlib.Path.read_text, then print one word and count per line. Compare the result with a manual count for the first sentence.`,'https://docs.python.org/3/tutorial/datastructures.html')
 ],6),
 book('layout','A responsive grid in CSS','Build a fluid collection of cards with one CSS rule for column sizing.','Tutorial','Frontend','Intermediate',10,'layout',[
 lesson('Let the container decide',`Save this as index.html and open it in a browser. Drag the window edge slowly and watch when the number of columns changes.

~~~html
<style>
  .shelf {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  }
  article { padding: 32px; background: lavender; }
</style>
<div class="shelf">
  <article>APIs</article>
  <article>Databases</article>
  <article>Networking</article>
</div>
~~~

The inner min lets a card shrink below 220px when the container itself is smaller. The fractional unit lets columns grow to use remaining space.

## Challenge

At 692px of available shelf width, three 220px columns and two 16px gaps fit exactly. Try a 691px shelf and explain why the last card wraps.`,'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Grids')
 ],5),
 book('cache','When a cache makes things worse','Follow a campus timetable through a stale cache and choose a freshness rule.','Article','System design','Intermediate',6,'cloud',[
 lesson('The room changed at noon',`Imagine a timetable requested by 2,000 students. Fetching the same rows repeatedly feels wasteful. A cache with a ten-minute lifetime makes the page fast, and a quiet week makes it look correct.

At 11:59 the cache stores Room B. At noon the organizer moves a 12:05 lecture to Room D. The cached answer survives until 12:09. A student following the page can arrive at the wrong door while the dashboard still shows excellent latency.

## Start with the cost of being wrong

A public event archive can tolerate old data for an hour. A room assignment five minutes before class cannot. Set a freshness target for each piece of data before choosing a cache duration.

## Separate what changes

Keep long-lived descriptions apart from room assignments. On a schedule update, invalidate the affected room entry. Use a short expiry as a fallback and show when the assignment was last checked.

## Test the failure

Write an example timeline with one missed invalidation. Decide how long an incorrect answer could survive. Measure the age of returned data alongside speed. A fast response is valuable only when it still helps the person using it.`)
 ],4)
]
