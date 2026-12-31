'use client'

import {useState,useEffect,useRef,type ReactNode} from 'react'
import {BookOpen,Bookmark,Check,Clock3,Layers,Play,Search,SlidersHorizontal,SquarePlay,FileText,FolderOpen,GraduationCap,X,ChartNoAxesColumn,Star,Download,PanelTop,Clipboard,BookMarked,Menu,PenLine,Link2} from 'lucide-react'
import {toCard,type Card,type Entry,type Lesson,type Asset,fileURL,videoId,kinds,levels} from '../lib/models'

export async function api<T>(query='',init:RequestInit={}):Promise<T>{
 const res=await fetch('/api/library'+query,{...init,cache:'no-store',headers:{'X-Layerbook':'studio',...init.headers}})
 const data=await res.json().catch(()=>null) as (T&{error?:string})|null
 if(!res.ok||!data)throw new Error(data?.error||'Could not reach the library. Try again.')
 return data
}
export function Brand(){return <a href="/" className="brand"><img width={36} height={36} src="/favicon.svg" alt=""/>Layerbook</a>}
export const typeIcon={Course:BookOpen,Tutorial:SquarePlay,Resource:FolderOpen,Article:FileText}
export const typeName={Course:'Courses',Tutorial:'Tutorials',Resource:'Resources',Article:'Articles'}
const sheets:string[][]=[
 [
  "arrays",
  "JavaScript array methods",
  "JavaScript",
  "keyboard",
  "js",
  "Turn a list of orders into a total with filter, map and reduce.",
  "Keep matching rows",
  "filter returns a new array. The callback decides which rows survive.",
  "Transform and combine",
  "map produces one value per row. reduce combines values into a single result. Start the sum at zero so an empty list also works.",
  "const orders = [\n  { price: 80, paid: true },\n  { price: 60, paid: false },\n  { price: 20, paid: true }\n]\nconst prices = orders.filter(o => o.paid).map(o => o.price)\nconst total = prices.reduce((sum, price) => sum + price, 0)\nconsole.log(total)",
  "100. The unpaid order is excluded before the sum.",
  "Apply a 10% discount to every paid order. The new total should be 90."
 ],
 [
  "python-count",
  "Python word counter",
  "Python",
  "python",
  "py",
  "Count repeated words and rank them with the standard library.",
  "Normalize the input",
  "casefold makes comparisons case-insensitive. The regular expression below extracts runs of letters or digits, plus underscores.",
  "Count and rank",
  "Counter stores a frequency for each word. most_common returns pairs ordered by frequency. Ties follow the first appearance.",
  "from collections import Counter\nimport re\n\ntext = \"Code, test, code! Read and test.\"\nwords = re.findall(r\"\\w+\", text.casefold())\ncounts = Counter(words)\nfor word, count in counts.most_common(2):\n    print(word, count)",
  "code 2 and test 2 on separate lines.",
  "Replace text with a paragraph of your own. Exclude words shorter than four characters before counting."
 ],
 [
  "joins",
  "SQL joins and grouping",
  "SQL",
  "data",
  "sql",
  "Count orders per customer without losing customers who have none.",
  "Keep every customer",
  "A LEFT JOIN keeps rows from the left table even when there is no matching order. Missing order fields become NULL.",
  "Count the right column",
  "COUNT(*) includes the unmatched row. COUNT(o.id) ignores NULL, giving zero for a customer without orders.",
  "WITH customers(id, name) AS (VALUES (1,'Ada'),(2,'Sam')),\norders(id, customer_id) AS (VALUES (10,1),(11,1))\nSELECT c.name, COUNT(o.id) AS order_count\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name\nORDER BY c.id;",
  "Ada has 2 orders. Sam has 0. Run in SQLite or PostgreSQL.",
  "Add the order (12,2). Then use HAVING COUNT(o.id) > 1 to keep only repeat customers."
 ],
 [
  "search",
  "Binary search in C++",
  "DSA",
  "branch",
  "cpp",
  "Trace a search interval and avoid off-by-one errors.",
  "Define the interval",
  "In a sorted array, keep possible matches between lo and hi, including both endpoints. When lo exceeds hi, the interval is empty.",
  "Discard half",
  "Compare the middle element with the target. Exclude mid from the next interval so every step makes progress. Time is O(log n).",
  "#include <iostream>\nint main() {\n    int a[] = {2, 5, 8, 13, 21}, target = 13;\n    int lo = 0, hi = 4;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] == target) { std::cout << mid; return 0; }\n        if (a[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    std::cout << -1;\n}",
  "3, the zero-based index of 13.",
  "Try 2, 21 and 10. The answers should be 0, 4 and -1."
 ],
 [
  "pointers",
  "C pointers and addresses",
  "C",
  "computer",
  "c",
  "Use pointers to swap two values in the calling function.",
  "Take an address",
  "The expression &x gives the address of x. An int pointer holds the address of an int. Pass the addresses of both variables to swap.",
  "Write through a pointer",
  "The expression *a accesses the value at the address stored in a. Save the old value before overwriting it. Only dereference valid pointers.",
  "#include <stdio.h>\nvoid swap(int *a, int *b) {\n    int old = *a;\n    *a = *b;\n    *b = old;\n}\n\nint main(void) {\n    int x = 3, y = 7;\n    swap(&x, &y);\n    printf(\"%d %d\\n\", x, y);\n    return 0;\n}",
  "7 3. The changes survive the return from swap.",
  "Write a function that takes one int pointer and doubles the value. Call it twice with an initial value of 5."
 ],
 [
  "api",
  "Node.js HTTP responses",
  "Backend",
  "cloud",
  "js",
  "Build a local JSON endpoint using only the Node.js standard library.",
  "Match the request",
  "A route combines an HTTP method and a path. GET /health reads a status. A request for an unknown path should get a 404 response.",
  "Send JSON",
  "Set the response code and content type before ending the response. JSON.stringify converts an object to text.",
  "const http = require('node:http')\nhttp.createServer((req, res) => {\n  const ok = req.method === 'GET' && req.url === '/health'\n  res.writeHead(ok ? 200 : 404, {\n    'Content-Type': 'application/json'\n  })\n  res.end(JSON.stringify(ok ? { ok: true } : { error: 'Missing' }))\n}).listen(3000, '127.0.0.1')",
  "Run node api.js in a CommonJS folder. Open http://127.0.0.1:3000/health to see {\"ok\":true}. Stop with Ctrl+C.",
  "Add GET /courses and return an array of course names. Verify that /unknown still returns 404."
 ],
 [
  "grid",
  "Responsive CSS Grid",
  "Frontend",
  "layout",
  "html",
  "Build a responsive card layout without a CSS framework.",
  "Set a flexible minimum",
  "min(100%, 220px) allows a card to shrink below 220 pixels on narrow screens. The 1fr maximum shares remaining space equally.",
  "Fit the columns",
  "auto-fit creates as many tracks as will fit and collapses unused tracks. The gap applies between cards, never around the outside.",
  "<!doctype html>\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Course grid</title>\n<style>\nmain { display:grid; gap:16px;\n  grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));\n}\narticle { background:#e5f4ef; padding:24px; font:18px system-ui }\n</style>\n<main>\n  <article>Java</article><article>SQL</article><article>C</article>\n</main>",
  "Open grid.html and narrow the window. Three cards wrap into two columns and then one.",
  "Add three more cards and change the minimum width to 280px. Observe when the layout switches to two columns."
 ],
 [
  "git-flow",
  "Git branch workflow",
  "Git",
  "paper",
  "md",
  "Use a review checklist to take a small feature from branch to merge.",
  "Start with a clean tree",
  "Run git status before switching branches. Keep unrelated edits separate. Start from an up-to-date main branch or substitute your default branch.",
  "Review before committing",
  "Stage only the intended files. Review the staged diff for accidental edits or credentials. Run your project tests before pushing.",
  "# Feature checklist\n- [ ] Check git status and confirm the starting branch.\n- [ ] Create a branch with git switch -c docs/setup\n- [ ] Edit README.md and inspect git diff\n- [ ] Stage only README.md with git add README.md\n- [ ] Review git diff --staged\n- [ ] Test the documented setup in a clean folder.\n- [ ] Commit with git commit -m \"Document local setup\"\n- [ ] Push with git push -u origin docs/setup\n- [ ] Open a pull request and describe how to verify it.",
  "The pull request should contain only the intended README changes.",
  "In a practice repository, compare git diff with git diff --staged immediately after staging the file."
 ]
]

function sheetPDF(row:string[]){
 const [slug,title,topic,,ext,summary,h1,p1,h2,p2,example,result,task]=row
 let stream=''
 function box(y:number,h:number,color:string){
  stream+=color+' rg 40 '+y+' 515 '+h+' re f\n'
 }
 function line(x:number,y:number,s:string,size=11,font=1,color='0.09 0.14 0.20'){
  stream+=color+' rg BT /F'+font+' '+size+' Tf '+x+' '+y+' Td ('+s.replace(/[\\()]/g,'\\const picks:Entry[]=[')+') Tj ET\n'
 }
 function paragraph(y:number,s:string){
  let t=''
  for(const word of s.split(' ')){
   if(t.length+word.length>79){line(44,y,t);y-=15;t=''}
   t+=(t?' ':'')+word
  }
  line(44,y,t)
 }
 const green='0.01 0.39 0.32'
 box(795,4,green)
 line(44,771,'LAYERBOOK    /    '+topic.toUpperCase(),10,2,green)
 line(44,728,title,27,2)
 paragraph(704,summary)
 line(44,654,'01    '+h1,15,2,green)
 paragraph(633,p1)
 line(44,571,'02    '+h2,15,2,green)
 paragraph(550,p2)
 box(288,208,'0.06 0.12 0.18')
 line(55,474,slug+'.'+ext,11,2,'0.52 0.92 0.81')
 example.split('\n').forEach((s,i)=>line(55,451-i*13,s,10,3,'1 1 1'))
 line(44,257,'CHECK YOUR RESULT',10,2,green)
 paragraph(236,result)
 line(44,167,'TRY IT YOURSELF',10,2,green)
 paragraph(146,task)
 box(74,1,green)
 line(44,52,'Layerbook     /     Coding references',10,2)
 line(509,52,'1 / 1',10)
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>',
 ...['Helvetica','Helvetica-Bold','Courier'].map(f=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+f+' >>'),
 '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream']
 let out='%PDF-1.4\n',xref='xref\n0 8\n0000000000 65535 f \n'
 objects.forEach((obj,i)=>{
  xref+=String(out.length).padStart(10,'0')+' 00000 n \n'
  out+=(i+1)+' 0 obj\n'+obj+'\nendobj\n'
 })
 return out+xref+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+out.length+'\n%%EOF\n'
}

const references:Entry[]=sheets.map(([slug,title,topic,cover,ext,summary,h1,p1,h2,p2,example,result,task],i)=>({
 id:'ref-'+slug,title,topic,cover:cover as Entry['cover'],summary:'PDF + '+ext.toUpperCase()+' / '+summary,
 kind:'Resource',level:'Beginner',minutes:5,custom:null,status:'published',featured:false,updated:Date.UTC(2026,11,31)-i,
 lessons:[{id:'ref-'+slug,title,files:[],link:'',body:[
 '## '+h1,p1,'## '+h2,p2,'~~~'+ext+'\n'+example+'\n~~~','## Check your result',result,'## Try it yourself',task
 ].join('\n\n')}]
}))

function SheetDownloads({unit}:{unit:Lesson}){
 const row=sheets.find(r=>'ref-'+r[0]===unit.id)
 if(!row)return null
 const [slug,,,,ext]=row
 return <div className="media">
  <a className="attachment" href={'data:application/pdf;base64,'+btoa(sheetPDF(row))} download={slug+'.pdf'}><FileText size={20}/><span>Download PDF<small>One-page guide</small></span><Download size={18}/></a>
  <a className="attachment" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(row[10]+'\n')} download={slug+'.'+ext}><Clipboard size={20}/><span>{slug+'.'+ext}<small>{ext==='md'?'Git checklist':'Example file'}</small></span><Download size={18}/></a>
 </div>
}

const picks:Entry[]=[
  ...references,
  {
    "id": "yt-python",
    "title": "Python | freeCodeCamp",
    "topic": "Python",
    "minutes": 267,
    "cover": "python",
    "summary": "Learn variables, loops, functions and classes with Mike Dane.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502400000,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Python | freeCodeCamp",
        "body": "Practice after watching\n\nBuild a guessing game that counts attempts and stops after five guesses.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=rfscVS0vtbw"
      }
    ]
  },
  {
    "id": "yt-sql",
    "title": "SQL | freeCodeCamp",
    "topic": "SQL",
    "minutes": 260,
    "cover": "data",
    "summary": "Query a company database with Mike Dane using joins, aggregates and subqueries.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399999,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "SQL | freeCodeCamp",
        "body": "Practice after watching\n\nCreate customer and order tables. Use a LEFT JOIN to find customers with zero orders.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=HXV3zeQKqGY"
      }
    ]
  },
  {
    "id": "yt-html",
    "title": "HTML & CSS | SuperSimpleDev",
    "topic": "Frontend",
    "minutes": 391,
    "cover": "layout",
    "summary": "Build a responsive video homepage with CSS Grid, Flexbox and positioning.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399998,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "HTML & CSS | SuperSimpleDev",
        "body": "Practice after watching\n\nRecreate the Layerbook card grid with one column on mobile and three on desktop.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=G3e-cpL7ofc"
      }
    ]
  },
  {
    "id": "yt-node",
    "title": "Node.js & Express | freeCodeCamp",
    "topic": "Backend",
    "minutes": 494,
    "cover": "cloud",
    "summary": "Follow John Smilga from Node modules and async file operations to Express routes and middleware.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399997,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Node.js & Express | freeCodeCamp",
        "body": "Practice after watching\n\nBuild GET and POST routes for a reading list. Reject an empty title and test both responses.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=Oe421EPjeBE"
      }
    ]
  },
  {
    "id": "yt-c",
    "title": "C Programming | freeCodeCamp",
    "topic": "C",
    "minutes": 226,
    "cover": "keyboard",
    "summary": "Practice C with Mike Dane, from console input and loops to pointers and structs.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399996,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "C Programming | freeCodeCamp",
        "body": "Practice after watching\n\nStore three student records in an array of structs and print the highest score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=KJgsSFOSQv0"
      }
    ]
  },
  {
    "id": "yt-react",
    "title": "React | Bro Code",
    "topic": "Frontend",
    "minutes": 243,
    "cover": "layout",
    "summary": "Turn a page into reusable components and manage forms, state and effects with hooks.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399990,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "React | Bro Code",
        "body": "Practice after watching\n\nBuild a task list with a filter for unfinished tasks. Keep each task editable.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=CgkZ7MvWUAA"
      }
    ]
  },
  {
    "id": "yt-java",
    "title": "Java | Programming with Mosh",
    "topic": "Java",
    "minutes": 150,
    "cover": "computer",
    "summary": "Start with the JDK, then use types, conditions and loops to build a calculator.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399989,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Java | Programming with Mosh",
        "body": "Practice after watching\n\nWrite a program that reads five marks and prints the average and highest score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=eIrMbAQSU34"
      }
    ]
  },
  {
    "id": "yt-python-hindi",
    "title": "Python in Hindi | CodeWithHarry",
    "topic": "Python",
    "minutes": 650,
    "cover": "python",
    "summary": "Learn Python in Hindi through exercises on collections, functions, files and classes.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399988,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Python in Hindi | CodeWithHarry",
        "body": "Practice after watching\n\nBuild a contact book that saves names and numbers to a file and reloads them on startup.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=UrsmFxEIp5k"
      }
    ]
  },
  {
    "id": "yt-typescript",
    "title": "TypeScript | freeCodeCamp",
    "topic": "TypeScript",
    "minutes": 286,
    "cover": "keyboard",
    "summary": "Add type checks to JavaScript with interfaces, unions, narrowing and generics.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399987,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "TypeScript | freeCodeCamp",
        "body": "Practice after watching\n\nModel a request as loading, success or error. Make the compiler catch attempts to read data before success.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=30LWjhZzg50"
      }
    ]
  },
  {
    "id": "yt-cpp",
    "title": "C++ | freeCodeCamp",
    "topic": "C++",
    "minutes": 241,
    "cover": "computer",
    "summary": "Practice functions, arrays, pointers and classes with short console programs.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399986,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "C++ | freeCodeCamp",
        "body": "Practice after watching\n\nBuild a quiz with a Question class. Shuffle five questions and display the final score.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=vLnPwxZdW4Y"
      }
    ]
  },
  {
    "id": "yt-ml",
    "title": "Machine Learning for Everybody | freeCodeCamp",
    "topic": "Machine Learning",
    "minutes": 234,
    "cover": "data",
    "summary": "Compare classifiers and regression models and learn why a separate test set matters.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399985,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Machine Learning for Everybody | freeCodeCamp",
        "body": "Practice after watching\n\nTrain two classifiers on the same split of the Iris dataset. Compare their mistakes on the test set.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=i_LwzRVP7bg"
      }
    ]
  },
  {
    "id": "yt-docker",
    "title": "Docker | freeCodeCamp",
    "topic": "DevOps",
    "minutes": 130,
    "cover": "cloud",
    "summary": "Package an application in an image and learn how containers use networks and volumes.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399984,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Docker | freeCodeCamp",
        "body": "Practice after watching\n\nContainerize a small web server. Map its port and verify that the homepage opens from the host.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=fqMOX6JJhGo"
      }
    ]
  },
  {
    "id": "yt-flutter",
    "title": "Flutter & Dart | freeCodeCamp",
    "topic": "Mobile",
    "minutes": 2220,
    "cover": "layout",
    "summary": "Build a cross-platform notes app with Dart, Flutter widgets, authentication and persistent storage.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399983,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Flutter & Dart | freeCodeCamp",
        "body": "Practice after watching\n\nAdd a search field to the notes screen. Check that clearing it restores the complete list.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=VPvVD8t02U8"
      }
    ]
  },
  {
    "id": "yt-algorithms",
    "title": "Algorithms & Data Structures | freeCodeCamp",
    "topic": "DSA",
    "minutes": 322,
    "cover": "branch",
    "summary": "Compare linear and binary search, explore linked lists and trace merge sort.",
    "kind": "Course",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399982,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Algorithms & Data Structures | freeCodeCamp",
        "body": "Practice after watching\n\nCount comparisons for both search algorithms on a sorted list of 100 numbers. Try a missing target too.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=8hly31xKli0"
      }
    ]
  },
  {
    "id": "yt-kubernetes",
    "title": "Kubernetes | TechWorld with Nana",
    "topic": "DevOps",
    "minutes": 226,
    "cover": "cloud",
    "summary": "Learn how pods, deployments, services and configuration fit together in a cluster.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399981,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Kubernetes | TechWorld with Nana",
        "body": "Practice after watching\n\nDeploy a sample web app locally with two replicas. Delete one pod and watch the deployment replace it.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=X48VuDVv0do"
      }
    ]
  },
  {
    "id": "yt-pytorch",
    "title": "Deep Learning with PyTorch | freeCodeCamp",
    "topic": "Machine Learning",
    "minutes": 1540,
    "cover": "data",
    "summary": "Practice tensor operations, training loops, image classification and transfer learning.",
    "kind": "Course",
    "level": "Intermediate",
    "custom": null,
    "status": "published",
    "updated": 1798502399980,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Deep Learning with PyTorch | freeCodeCamp",
        "body": "Practice after watching\n\nTrain a small image classifier. Plot training and validation loss and inspect three wrong predictions.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=V_xro1bcAuA"
      }
    ]
  },
  {
    "id": "yt-networks",
    "title": "Neural Networks Explained | 3Blue1Brown",
    "topic": "Machine Learning",
    "minutes": 19,
    "cover": "branch",
    "summary": "See how layers of neurons turn handwritten digits into predictions.",
    "kind": "Tutorial",
    "level": "Beginner",
    "custom": null,
    "status": "published",
    "updated": 1798502399979,
    "featured": false,
    "lessons": [
      {
        "id": "video",
        "title": "Neural Networks Explained | 3Blue1Brown",
        "body": "Practice after watching\n\nDraw a network with three inputs, two hidden neurons and one output. Count the weights and biases.",
        "files": [],
        "link": "https://www.youtube.com/watch?v=aircAruvnKk"
      }
    ]
  }
]

function PublicImage({src,priority,fallback}:{src:string,priority:boolean,fallback:string}){
 const ref=useRef<HTMLImageElement>(null)
 useEffect(()=>{
  const img=ref.current
  if(!img)return
  let active=true,url=''
  async function load(){
   const cache=await caches.open('layerbook-public-covers-v1')
   let response=await cache.match(src)
   if(!response){
    response=await fetch(src)
    if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error()
    const copy=response.clone()
    void cache.put(src,copy).then(async()=>{
     const keys=await cache.keys()
     await Promise.all(keys.slice(0,Math.max(0,keys.length-12)).map(k=>cache.delete(k)))
    }).catch(()=>{})
   }
   const blob=await response.blob()
   if(active){url=URL.createObjectURL(blob);img!.src=url}
  }
  load().catch(()=>{if(active)img.src=src})
  return ()=>{active=false;if(url)URL.revokeObjectURL(url)}
 },[src])
 return <img ref={ref} decoding="async" fetchPriority={priority?'high':'auto'} alt="" onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/>
}
export function Cover({item,priority=false}:{item:Card|Entry,priority?:boolean}){
 const pick=picks.find(p=>p.id===item.id)
 const fallback='/'+item.cover+'.svg'
 const video=pick&&videoId(pick.lessons[0].link)
 const src=item.custom?fileURL(item.custom):video?'https://i.ytimg.com/vi/'+video+'/mqdefault.jpg':fallback
 return <div className={'art '+item.cover+(item.custom||video?' custom':'')}>
 {priority&&item.custom&&'count' in item&&item.status==='published'?
 <PublicImage key={src} src={src} priority={priority} fallback={fallback}/>:
 <img key={src} src={src} alt="" loading={priority?'eager':'lazy'} decoding="async" fetchPriority={priority?'high':'auto'} onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/>}
 </div>
}
function BookmarkButton({active,onClick,title}:{active:boolean,onClick:()=>void,title:string}){
 return <button className={'save'+(active?' selected':'')} aria-pressed={active} onClick={onClick} aria-label={(active?'Unsave ':'Save ')+title} title={active?'Remove from saved':'Save for later'}><Bookmark size={19} fill={active?'currentColor':'none'}/></button>
}
export function Meta({item}:{item:Card}){
 return <div className="meta">
 {item.kind==='Course'&&<><span><Layers size={16}/>{item.count} {item.count===1?'lesson':'lessons'}</span><i/></>}
 <span><Clock3 size={16}/>{item.minutes} min</span><i/><span><ChartNoAxesColumn size={17}/>{item.level}</span>
 </div>
}
function useDevice<T>(key:string,init:T):[T,(v:T)=>void]{
 const [value,put]=useState(init)
 useEffect(()=>{try{const v=localStorage.getItem('layerbook-'+key);if(v)put(JSON.parse(v))}catch{}},[key])
 return [value,(v:T)=>{put(v);try{localStorage.setItem('layerbook-'+key,JSON.stringify(v))}catch{alert('Browser storage is unavailable. Changes will last for this visit only.')}}]
}
export function Modal({children,close,label}:{children:ReactNode,close:()=>void,label:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
 return <dialog aria-label={label} ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}}><div className="modalbox">{children}</div></dialog>
}
function CodeBlock({text}:{text:string}){
 const [copied,set]=useState(false)
 async function copy(){try{await navigator.clipboard.writeText(text);set(true);setTimeout(()=>set(false),1700)}catch{alert('Please select the text and copy it manually.')}}
 return <div className="code"><button className="icon" onClick={copy} aria-label="Copy code">{copied?<Check/>:<Clipboard/>}</button><pre><code>{text}</code></pre></div>
}
function Notes({body}:{body:string}){
 return <div className="prose">{body.split('~~~').map((chunk,i)=>{
  if(i%2)return <CodeBlock key={i} text={chunk.replace(/^[\w-]*\r?\n/,'').trimEnd()}/>
  return chunk.trim().split(/\n\s*\n/).filter(Boolean).map((part,j)=>part.startsWith('## ')?<h2 key={i+'-'+j}>{part.slice(3)}</h2>:<p key={i+'-'+j}>{part}</p>)
 })}</div>
}
function Media({a}:{a:Asset}){
 const src=fileURL(a)
 return <div className="media">
 {a.type.startsWith('video/')?<video controls preload="metadata" src={src}/>:a.type.startsWith('audio/')?<audio controls preload="metadata" src={src}/>:a.type.startsWith('image/')?<img src={src} alt={a.name}/>:null}
 <a className="attachment" href={src+'&download=1'} download={a.name}><FileText size={20}/><span>{a.name}<small>{a.size>1048576?(a.size/1048576).toFixed(1)+' MB':Math.ceil(a.size/1024)+' KB'}</small></span><Download size={18}/></a></div>
}
export function LessonContent({unit,asFile=false}:{unit:Lesson,asFile?:boolean}){
 const id=videoId(unit.link)
 const [play,show]=useState(false)
 const text='data:text/plain;charset=utf-8,'+encodeURIComponent(unit.title+'\n\n'+unit.body)
 return <>
 {id&&(play?<iframe className="player" title={unit.title} src={'https://www.youtube-nocookie.com/embed/'+id} allowFullScreen/>:<button className="quiet yt" onClick={()=>show(true)}><Play size={17}/>Load YouTube video</button>)}
 {unit.files.filter(a=>/^(video|audio)\//.test(a.type)).map(a=><Media a={a} key={a.id}/>)}
 {asFile&&<SheetDownloads unit={unit}/>}
 <Notes body={unit.body}/>
 {unit.link&&/^https:\/\//i.test(unit.link)&&<a className="source" href={unit.link} target="_blank" rel="noopener noreferrer"><Link2 size={17}/>{id?'Watch on YouTube':'Open reference'} · {unit.link.split('/')[2]}</a>}
 {unit.files.filter(a=>!/^(video|audio)\//.test(a.type)).map(a=><Media a={a} key={a.id}/>)}
 {asFile&&unit.body&&<a href={text} download={unit.title+'.txt'} className="quiet export"><Download size={18}/>Download notes</a>}
 </>
}
type HistoryMap=Record<string,{current:string,done:string[],time:number}>
const tabs=['Explore','My learning','Saved']
function readHash(){
 const [section,id,unit]=location.hash.slice(1).split('/')
 return {section:section||'explore',id,unit}
}
type Route=ReturnType<typeof readHash>
const initialRoute:Route={section:'explore',id:'',unit:''}
export default function Library(){
 const [cards,setCards]=useState<Card[]>([]),[item,choose]=useState<Entry|null>(null)
 const [route,setRoute]=useState(initialRoute),[error,report]=useState(''),[busy,wait]=useState(true)
 const [saved,save]=useDevice<string[]>('saves',[]),[records,record]=useDevice<HistoryMap>('records',{})
 const [query,search]=useState(''),[kind,selectKind]=useState('All'),[level,setLevel]=useState(''),[topic,setTopic]=useState(''),[sort,sortBy]=useState('Newest')
 const [filter,showFilter]=useState(false),[mobile,menu]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 const reset=()=>{search('');setLevel('');setTopic('');selectKind('All');sortBy('Newest')}
 function fetchList(){
  report('');wait(true)
  api<Card[]>().then(rows=>setCards([...rows,...picks.map(toCard)])).catch(e=>report(e.message)).finally(()=>wait(false))
 }
 useEffect(()=>{
  fetchList()
  const onHash=()=>{setRoute(readHash());report('');window.scrollTo(0,0);menu(false)}
  const shortcut=(e:KeyboardEvent)=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes((e.target as HTMLElement).tagName)){e.preventDefault();input.current?.focus()}}
  onHash();window.addEventListener('hashchange',onHash);window.addEventListener('keydown',shortcut)
  return ()=>{window.removeEventListener('hashchange',onHash);window.removeEventListener('keydown',shortcut)}
 },[])
 const reading=route.section==='read'&&!!route.id
 useEffect(()=>{
  let valid=true
  if(reading){
   if(item?.id===route.id)return
   const pick=picks.find(p=>p.id===route.id)
   choose(null);(pick?Promise.resolve(pick):api<Entry>('?id='+encodeURIComponent(route.id))).then(data=>{if(valid)choose(data)}).catch(e=>{if(valid)report(e.message)})
  }else choose(null)
  return ()=>{valid=false}
 },[route.id,reading])
 useEffect(()=>{
  if(reading&&item?.id===route.id){
   const current=item.lessons.find(l=>l.id===route.unit)?.id||item.lessons[0].id
   record({...records,[item.id]:{current,done:records[item.id]?.done||[],time:Date.now()}})
  }
 },[item,route.unit])
 const tab=route.section==='saved'?2:route.section==='learning'?1:0
 const filters=[topic,level,sort==='Newest'?'':sort].filter(Boolean).length
 const finding=!!query.trim()
 const feature=tab===0&&!finding&&kind==='All'&&!filters?cards.find(c=>c.featured&&c.status==='published')||cards.find(c=>c.kind==='Course'&&c.status==='published'):undefined
 function bookmark(c:Card){
  return <BookmarkButton title={c.title} active={saved.includes(c.id)} onClick={()=>save(saved.includes(c.id)?saved.filter(id=>id!==c.id):[...saved,c.id])}/>
 }
 const path=(c:Card)=>'#read/'+c.id+'/'+(records[c.id]?.current||'')
 const action=(c:Card)=>c.status==='coming'?'Coming soon':records[c.id]?.done.length>=c.count?'Review':records[c.id]?'Continue learning':c.kind==='Course'?'Start course':c.kind==='Resource'?'View resource':'Start reading'
 const collection=cards.filter(c=>(tab===0||(tab===1?records[c.id]:saved.includes(c.id)))&&(!level||level===c.level)&&(!topic||c.topic===topic)&&(!finding||[c.title,c.summary,c.topic,c.kind,c.level].join(' ').toLowerCase().includes(query.trim().toLowerCase())))
 const list=collection.filter(c=>(kind==='All'||kind===c.kind)&&!(feature?.id===c.id&&collection.length>1))
 if(sort==='Shortest')list.sort((a,b)=>a.minutes-b.minutes)
 else if(sort==='Title')list.sort((a,b)=>a.title.localeCompare(b.title))
 else if(tab===1)list.sort((a,b)=>records[b.id].time-records[a.id].time)
 const choices=Array.from(new Set(cards.map(c=>c.topic))).sort()
 const nav=<>{tabs.map((t,i)=><a key={t} href={'#'+['explore','learning','saved'][i]} className={!reading&&tab===i?'current':''} onClick={()=>{reset();menu(false)}}>{t}</a>)}</>
 const header=<header><div className="wrap navbar"><Brand/><nav>{nav}</nav>
 <div className="extras"><label className="search"><Search size={18}/><input ref={input} placeholder="Search library" aria-label="Search library" value={query} onChange={e=>{search(e.target.value);if(reading)location.hash='explore'}}/>{query?<button className="icon" aria-label="Clear search" onClick={()=>search('')}><X size={16}/></button>:<kbd>/</kbd>}</label>
 <a className="studio-link" href="/studio"><PanelTop size={17}/>Studio</a>
 <button className="menu icon" aria-label="Open navigation" aria-expanded={mobile} onClick={()=>menu(!mobile)}>{mobile?<X/>:<Menu/>}</button></div></div>
 {mobile&&<nav className="mobilenav">{nav}</nav>}</header>
 const current=cards.find(c=>c.id===item?.id)
 const u=item?.lessons.findIndex(l=>l.id===route.unit)??0,index=Math.max(u,0)
 const unit=item?.lessons[index]
 function finish(){
  if(!item||!unit)return
  const old=records[item.id]?.done||[],done=Array.from(new Set([...old,unit.id]))
  record({...records,[item.id]:{done,current:unit.id,time:Date.now()}})
  const next=item.lessons[index+1]||item.lessons.find(l=>!done.includes(l.id))
  if(next)location.hash='read/'+item.id+'/'+next.id
 }
 const done=item?records[item.id]?.done||[]:[]
 const completed=item?.lessons.every(l=>done.includes(l.id))
 return <>{header}
 <main className="wrap">
 {error?<div className="notice"><h1>Unable to load</h1><p>{error}</p><a className="dark" href="/">Reload library</a></div>:
 busy||reading&&(!item||!unit||!current)?<div className="loading" role="status">Opening the library…</div>:
 reading&&item&&unit&&current?<div className="reader">
 <aside><a href="#explore" onClick={reset} className="back">Library</a>
 <h2>{item.title}</h2><Meta item={current}/>
 <progress value={item.lessons.filter(l=>done.includes(l.id)).length} max={item.lessons.length}/>
 <div className="lessonlist">{item.lessons.map((l,i)=><a key={l.id} className={i===index?'active':''} href={'#read/'+item.id+'/'+l.id}><span>{done.includes(l.id)?<Check size={15}/>:i+1}</span>{l.title}</a>)}</div></aside>
 <article className="reading" key={unit.id}><div className="between"><div className="eyebrow">{item.topic} · {item.kind==='Course'?'Lesson '+(index+1)+' of '+item.lessons.length:item.kind}</div>{bookmark(current)}</div>
 <h1>{unit.title}</h1><LessonContent unit={unit} asFile={item.kind==='Resource'}/>
 <div className="readfoot">{index>0&&<a className="quiet" href={'#read/'+item.id+'/'+item.lessons[index-1].id}>Previous</a>}
 {completed&&index===item.lessons.length-1?<a className="dark" href="#learning" onClick={reset}><Check size={18}/>Completed · My learning</a>:<button className="dark" onClick={finish}>{index<item.lessons.length-1?'Complete and continue':completed?'Completed':'Mark complete'}</button>}</div></article></div>
 :<>
 {feature&&<section className={'hero '+feature.cover}><div className="feature-text">
 <div className="eyebrow"><Star size={15} fill="currentColor"/>Featured {feature.kind.toLowerCase()}</div>
 <h1>{feature.title}</h1>
 <p>{feature.summary}</p>
 <Meta item={feature}/>
 <div className="actions"><a href={path(feature)} className="dark"><Play size={16} fill="currentColor"/>{action(feature)}</a>{bookmark(feature)}</div>
 </div><Cover item={feature} priority/></section>}
 <section className={'catalog '+(!feature?'solo':'')}>
 <div className="between catalog-head"><h2>{finding?'Search results':tab===0?'Explore the library':tabs[tab]}</h2>
 <button className={'quiet filter '+(filters?'active':'')} onClick={()=>showFilter(true)}><SlidersHorizontal size={17}/>Filters {filters>0&&'('+filters+')'}</button></div>
 {tab>0&&<p className="hint">Your {tab===1?'progress':'reading list'} is saved on this browser.</p>}
 <div className="types">{(['All',...kinds] as const).map(k=><button key={k} aria-pressed={kind===k} onClick={()=>selectKind(k)}>{k==='All'?'All':typeName[k]}</button>)}</div>
 {list.length?<div className="grid">{list.map((c,index)=>{
  const Icon=typeIcon[c.kind],coming=c.status==='coming',progress=records[c.id]
  return <article className="tile" key={c.id}>
   <div className="thumb"><Cover item={c} priority={index<2}/><div className="category"><Icon size={15}/>{c.kind}</div>{bookmark(c)}</div>
   <div className="tile-body"><span className="topic">{c.topic}</span>
   <h3>{coming?c.title:<a href={path(c)}>{c.title}</a>}</h3>
   {coming?<span className="soon">Coming soon</span>:<Meta item={c}/>}
   {progress&&!coming&&<div className="progress"><progress value={Math.min(c.count,progress.done.length)} max={c.count}/>{progress.done.length>=c.count?'Completed':progress.done.length+' of '+c.count+' complete'}</div>}
   </div></article>
 })}</div>:<div className="notice">{tab===2?<BookMarked/>:<GraduationCap/>}<h3>{finding||filters||kind!=='All'?'No matches':tab===1?'Your first lesson starts here':tab===2?'Save something for later':'New material is on the way'}</h3>
 <p>{finding||filters||kind!=='All'?'Try another topic or clear the filters.':tab===2?'Select the bookmark on any item to keep it here.':tab===1?'Open an item in Explore to track it here.':'Check back for new courses.'}</p>
 {(finding||filters>0||kind!=='All')?<button className="quiet" onClick={reset}>Clear filters</button>:tab!==0?<a href="#explore" className="dark" onClick={reset}>Explore library</a>:null}</div>}
 </section></>}
 </main><footer><div className="wrap between"><Brand/><a href="/studio"><PenLine size={16}/>Creator studio</a></div></footer>
 {filter&&<Modal label="Library filters" close={()=>showFilter(false)}><div className="between"><h2>Filters</h2><button className="icon" aria-label="Close" onClick={()=>showFilter(false)}><X/></button></div>
 <label>Topic<select value={topic} onChange={e=>setTopic(e.target.value)}><option value="">All topics</option>{choices.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Difficulty<select value={level} onChange={e=>setLevel(e.target.value)}><option value="">All levels</option>{levels.map(t=><option key={t}>{t}</option>)}</select></label>
 <label>Sort by<select value={sort} onChange={e=>sortBy(e.target.value)}><option>Newest</option><option>Shortest</option><option>Title</option></select></label>
 <div className="between"><button className="quiet" onClick={()=>{setLevel('');setTopic('');sortBy('Newest')}}>Reset</button><button onClick={()=>showFilter(false)} className="dark">Show {list.length} {list.length===1?'result':'results'}</button></div>
 </Modal>}</>
}
