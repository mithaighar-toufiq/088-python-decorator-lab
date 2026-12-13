
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="tousi088_progress";
var LESSONS=[
{id:"basics",title:"1 · Functions are objects",body:"In Python a function can be passed around, stored, and returned — just like a number. A decorator is simply a function that takes a function and returns a new one.",
code:"def shout(text):\n    return text.upper()\n\n# Assign the function itself (no brackets = no call)\nloud = shout\nprint(loud('hello'))   # HELLO\n\ndef apply(fn, value):\n    return fn(value)\n\nprint(apply(shout, 'hi'))  # HI",
trace:["Step 1: def shout -> creates function object, name 'shout' points to it.","Step 2: loud = shout -> 'loud' now points to the SAME function object.","Step 3: loud('hello') -> calls it, returns 'HELLO'.","Step 4: apply(shout, 'hi') -> passes the function in, fn(value) runs shout."],
quiz:{q:"What does `loud = shout` (no brackets) do?",opts:["Calls shout immediately","Makes loud point to the same function object","Copies the source code into a string"],a:1,why:"No brackets means no call — you are referencing the function object itself."}},
{id:"wrapper",title:"2 · Your first decorator",body:"A decorator wraps a function: the inner `wrapper` runs extra code before/after calling the original. The @ syntax is sugar for `greet = my_decorator(greet)`.",
code:"def announce(fn):\n    def wrapper():\n        print('--- before ---')\n        fn()\n        print('--- after ---')\n    return wrapper\n\n@announce\ndef greet():\n    print('Hello!')\n\ngreet()",
trace:["Step 1: def announce -> decorator defined.","Step 2: @announce over greet -> Python runs greet = announce(greet).","Step 3: announce returns wrapper, so name 'greet' now points to wrapper.","Step 4: greet() -> wrapper prints '--- before ---'.","Step 5: fn() inside wrapper -> original greet prints 'Hello!'.","Step 6: wrapper prints '--- after ---'."],
quiz:{q:"`@announce` above `def greet` is equivalent to…",opts:["greet = announce(greet)","announce = greet(announce)","greet() is called at import time"],a:0,why:"The @ syntax rebinds the name to whatever the decorator returns."}},
{id:"args",title:"3 · Arguments & return values",body:"Real decorators must forward any arguments with *args/**kwargs and return the wrapped function's result — otherwise they silently break the function.",
code:"def log_call(fn):\n    def wrapper(*args, **kwargs):\n        print('calling', fn.__name__, args, kwargs)\n        result = fn(*args, **kwargs)\n        print('returned', result)\n        return result\n    return wrapper\n\n@log_call\ndef add(a, b):\n    return a + b\n\nprint(add(2, 3))",
trace:["Step 1: add = log_call(add); 'add' now points to wrapper.","Step 2: add(2, 3) -> wrapper receives args=(2, 3), kwargs={}.","Step 3: prints \"calling add (2, 3) {}\".","Step 4: fn(*args, **kwargs) -> original add returns 5.","Step 5: prints 'returned 5', wrapper returns 5 to the caller."],
quiz:{q:"Why must wrapper `return result`?",opts:["Python requires every function to return something","So callers still receive the original function's return value","To make the decorator run faster"],a:1,why:"Without it, the decorated function would return None and break callers."}},
{id:"wraps",title:"4 · functools.wraps",body:"Wrapping replaces the function's name and docstring with wrapper's. `@functools.wraps(fn)` copies the metadata back — important for debugging, help(), and frameworks.",
code:"import functools\n\ndef log_call(fn):\n    @functools.wraps(fn)\n    def wrapper(*args, **kwargs):\n        print('calling', fn.__name__)\n        return fn(*args, **kwargs)\n    return wrapper\n\n@log_call\ndef add(a, b):\n    '''Add two numbers.'''\n    return a + b\n\nprint(add.__name__)  # 'add', not 'wrapper'\nprint(add.__doc__)   # 'Add two numbers.'",
trace:["Step 1: Without wraps, add.__name__ would be 'wrapper'.","Step 2: @functools.wraps(fn) copies __name__, __doc__, etc. onto wrapper.","Step 3: add.__name__ -> 'add'. Metadata preserved."],
quiz:{q:"What problem does functools.wraps solve?",opts:["It speeds up the wrapper","It preserves the original function's name/docstring","It lets the decorator take arguments"],a:1,why:"It copies metadata from the wrapped function onto the wrapper."}},
{id:"factory",title:"5 · Decorators with arguments",body:"To configure a decorator you add one more layer: a factory function that takes the options and returns the actual decorator. Note the extra pair of brackets: @repeat(3).",
code:"import functools\n\ndef repeat(times):\n    def decorator(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):\n            result = None\n            for _ in range(times):\n                result = fn(*args, **kwargs)\n            return result\n        return wrapper\n    return decorator\n\n@repeat(3)\ndef ping():\n    print('ping')\n\nping()  # prints ping three times",
trace:["Step 1: repeat(3) runs FIRST, returns the inner 'decorator' with times=3 captured.","Step 2: ping = decorator(ping) -> ping now points to wrapper.","Step 3: ping() -> loop runs original ping 3 times.","Step 4: wrapper returns the last result."],
quiz:{q:"In `@repeat(3)`, what runs first?",opts:["ping()","repeat(3), returning a decorator","wrapper()"],a:1,why:"The factory call repeat(3) produces the decorator that then wraps ping."}}
];
var cur=0,traceStep=0;
function loadP(){try{return JSON.parse(localStorage.getItem(KEY))||{done:{},answers:{}}}catch(e){return{done:{},answers:{}}}}
function saveP(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function highlight(code){
 return esc(code).replace(/(#[^\n]*)/g,'<span class="com">$1</span>')
  .replace(/\b(def|return|import|for|in|range|print)\b/g,'<span class="kw">$1</span>');
}
function renderNav(){
 var p=loadP();
 $("nav").innerHTML=LESSONS.map(function(l,i){
  return '<button data-l="'+i+'" class="'+(i===cur?"on":"")+(p.done[l.id]?" done":"")+'">'+esc(l.title)+(p.done[l.id]?" <svg width='12' height='11' viewBox='0 0 14 12' aria-hidden='true' style='vertical-align:-1px'><path d='M1.5 6.5L5 10 12.5 1.5' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/></svg>":"")+"</button>";
 }).join("")+'<button data-reset="1">Reset progress</button>';
 Array.prototype.forEach.call(document.querySelectorAll("[data-l]"),function(b){b.onclick=function(){cur=+b.getAttribute("data-l");traceStep=0;render()}});
 document.querySelector("[data-reset]").onclick=function(){try{localStorage.removeItem(KEY)}catch(e){}render()};
 var done=LESSONS.filter(function(l){return p.done[l.id]}).length;
 $("prog").value=Math.round(done/LESSONS.length*100);
 $("progText").textContent=done+" / "+LESSONS.length+" lessons complete";
}
function render(){
 renderNav();
 var l=LESSONS[cur],p=loadP();
 var traceHtml=l.trace.slice(0,traceStep).join("\n")||"(Press Step to walk the simulated trace.)";
 $("lesson").innerHTML="<h2>"+esc(l.title)+"</h2><p>"+esc(l.body)+"</p>"+
 "<pre>"+highlight(l.code)+"</pre>"+
 '<button class="ghost" id="copyCode">Copy Python code</button>'+
 "<h3>Simulated execution trace</h3><div class='trace' id='traceBox'>"+esc(traceHtml)+"</div>"+
 '<button class="act" id="stepBtn">Step <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:-1px"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg> ('+traceStep+"/"+l.trace.length+')</button>'+
 '<button class="ghost" id="traceReset">Restart trace</button>'+
 "<h3>Check yourself</h3><p>"+esc(l.quiz.q)+"</p>"+
 l.quiz.opts.map(function(o,i){return '<label class="opt"><input type="radio" name="quiz" value="'+i+'"> '+esc(o)+"</label>"}).join("")+
 '<button class="act" id="checkBtn">Check answer</button><p id="quizMsg" role="status">'+(p.done[l.id]?'<span class="ok"><svg width="12" height="11" viewBox="0 0 14 12" aria-hidden="true" style="vertical-align:-1px"><path d="M1.5 6.5L5 10 12.5 1.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg> Completed - '+esc(l.quiz.why)+"</span>":"")+"</p>"+
 '<div><button class="ghost" id="prevL"><svg width="12" height="11" viewBox="0 0 14 12" aria-hidden="true" style="vertical-align:-1px"><path d="M13 6H2M6 1.5L1.5 6 6 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Previous lesson</button><button class="ghost" id="nextL">Next lesson <svg width="12" height="11" viewBox="0 0 14 12" aria-hidden="true" style="vertical-align:-1px"><path d="M1 6h11M8 1.5L12.5 6 8 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
 $("stepBtn").onclick=function(){if(traceStep<l.trace.length)traceStep++;render()};
 $("traceReset").onclick=function(){traceStep=0;render()};
 $("copyCode").onclick=function(){var b=$("copyCode");if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(l.code).then(function(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy Python code"},1500)}).catch(function(){b.textContent="Copy blocked - select code manually";setTimeout(function(){b.textContent="Copy Python code"},2500)})}else{b.textContent="Clipboard unavailable here";setTimeout(function(){b.textContent="Copy Python code"},2500)}};
 $("prevL").onclick=function(){if(cur>0){cur--;traceStep=0;render()}};
 $("nextL").onclick=function(){if(cur<LESSONS.length-1){cur++;traceStep=0;render()}};
 $("checkBtn").onclick=function(){
  var sel=document.querySelector('input[name="quiz"]:checked');
  if(!sel){$("quizMsg").innerHTML='<span class="err">Pick an answer first.</span>';return}
  var p2=loadP();
  if(+sel.value===l.quiz.a){p2.done[l.id]=true;saveP(p2);render()}
  else{$("quizMsg").innerHTML='<span class="err">Not quite — re-read the lesson/trace and try again.</span>'}
 };
}
render();
window.__tousi088={LESSONS:LESSONS};
