// How programming languages work, in the lesson layout: the opening problem (hook), objectives, level names,
// common mistakes, Test yourself (multiple choice, output and code questions), the Learn exercise, summary,
// glossary, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Computerphile": { w: "Brady Haran's long-running channel where university computer scientists (mostly from Nottingham and other UK universities) explain ideas at a whiteboard.",
    l: [["Computerphile on YouTube", "https://www.youtube.com/@Computerphile", "hundreds of short explainers on languages, security and algorithms"]] },
  "Lex Clips": { w: "clips from Lex Fridman's long-form interviews; the clip used here is Guido van Rossum, who created Python and co-wrote its type-hint PEPs.",
    l: [["PEP 483: The Theory of Type Hints", "https://peps.python.org/pep-0483/", "Guido's own explanation of gradual typing"], ["PEP 484: Type Hints", "https://peps.python.org/pep-0484/", "the proposal that added type hints to Python"]] },
  "mycodeschool": { w: "free, carefully drawn lessons on pointers, memory and data structures that millions of computer science students have learned from.",
    l: [["Introduction to pointers in C/C++ (video)", "https://www.youtube.com/watch?v=h-HBipu_1P0", "the first video of their pointers series"], ["Dynamic memory allocation in C (video)", "https://www.youtube.com/watch?v=xDVC3wKjS64", "malloc, calloc, realloc and free"]] },
  "CS50": { w: "Harvard's introductory computer science course led by David J. Malan, free online; its shorts are taught by the course staff.",
    l: [["CS50x Lecture 4: Memory (video)", "https://www.youtube.com/watch?v=kcRdFGbzR1I", "the full lecture on pointers, malloc and memory bugs"], ["CS50x Lecture 4 notes", "https://cs50.harvard.edu/x/2025/notes/4/", "the same lecture as readable notes"]] },
  "Google for Developers": { w: "Google's official developer channel; the talk used here is by Rob Pike, one of Go's three creators.",
    l: [["Concurrency is not parallelism (Rob Pike)", "https://go.dev/blog/waza-talk", "the follow-up talk, on go.dev"], ["Effective Go", "https://go.dev/doc/effective_go", "the official guide to idiomatic Go"]] },
  "Let's Get Rusty": { w: "a channel dedicated to teaching Rust, including a full series that walks through the official Rust book chapter by chapter.",
    l: [["The Rust Book, chapter 4: Understanding Ownership", "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html", "the chapter the video follows"]] },
  "JSConf": { w: "the JavaScript community's conference series; the talk used here is by Lin Clark, who explained WebAssembly for Mozilla and co-founded the Bytecode Alliance.",
    l: [["A cartoon intro to WebAssembly (Mozilla Hacks)", "https://hacks.mozilla.org/2017/02/a-cartoon-intro-to-webassembly/", "Lin Clark's illustrated article series behind the talk"]] },
  "ByteByteGo": { w: "Alex Xu's channel, from the author of the System Design Interview books: short, clearly animated explanations of how systems work.",
    l: [["ByteByteGo newsletter", "https://blog.bytebytego.com/", "weekly illustrated articles on systems and languages"]] }
});
{
MORE({id:"lang.interpreter",
hook:{s:`<p>You write a five-line Python loop that adds up ten million numbers; it takes about a second. A colleague writes the same loop in C and it finishes in a few milliseconds. Then she sends you her program and it won't even start on your Mac, while your script runs anywhere Python is installed.</p>`,
 q:`Why is the same loop so much faster in one language, and why does the fast one only run on one kind of machine?`,
 a:`the difference is when and how source code becomes machine instructions. You'll learn ahead-of-time compilation, interpretation, bytecode with a virtual machine, and how a JIT mixes them.`},
obj:["Explain what a compiler and an interpreter each do, and the trade-off between speed and portability","Describe the bytecode + virtual machine + JIT model used by Java, C#, JavaScript and CPython","Explain why \"compiled vs interpreted\" describes an implementation, not a language"],
pit:["Saying \"Python is interpreted, so it is never compiled\": CPython compiles your source to bytecode first (the <code>.pyc</code> files).","Treating compiled vs interpreted as a property of a language rather than of an implementation (CPython interprets bytecode, PyPy JIT-compiles the same Python).","Forgetting JIT warm-up: JIT-compiled code is slow until the hot parts have been compiled, which hurts short scripts and serverless cold starts."],
mcq:[["A program compiled ahead of time for Linux on an x86 CPU is copied to a Mac with an ARM chip. What happens?",["It runs, but slowly, as the Mac has to interpret each instruction","It doesn't run: its machine code is for another CPU and system","It runs after the Mac has recompiled it for its own ARM chip"],1,"Ahead-of-time compilation produces machine code for one CPU and OS. That's why it's fast, and why you need a separate build for each platform: one for Linux on x86, another for macOS on ARM."],
 ["What does CPython do when you run <code>python app.py</code>?",["It reads the source line by line and executes each line on its own","It compiles the file to bytecode, which its virtual machine runs","It compiles the file to machine code, which the CPU then runs"],1,"The whole file is compiled to bytecode first (that's when a <code>SyntaxError</code> appears), then the bytecode loop runs it. Imported modules' bytecode is cached in <code>.pyc</code> files."],
 ["Why can a JIT compiler sometimes beat ahead-of-time compiled code?",["It makes machine code, while an ahead-of-time compiler makes bytecode","It can adapt the code to what really happens at run time","It has more time to optimise than a normal compiler has"],1,"Both make machine code, but a JIT also sees which types and branches really occur. So it can inline and specialise for them, and undo that (deoptimise) if an assumption breaks. An ahead-of-time compiler has more time, but must handle every possible input."],
 ["What is the main cost of a JIT?",["Portability: the compiled program is tied to one kind of CPU","Warm-up: hot code stays slow until it has been compiled","Build time: you compile the program before each start"],1,"Code runs in the interpreter until it's found to be hot, then compilation itself takes time and memory. Long-running servers win; short scripts may never reach the fast path. What you ship stays portable, because the machine code is made on the computer that runs it."],
 {k:"out",code:R`calls = ["f", "g", "f", "f", "g", "f"]
count, compiled = {}, []
for name in calls:
    count[name] = count.get(name, 0) + 1
    if count[name] == 3:
        compiled.append(name)
print(compiled, count["f"])`,a:"['f'] 4",why:"This models a JIT that compiles a function on its third call. <code>f</code> reaches 3 calls at the fourth event and is compiled once; <code>g</code> is only called twice, so it stays interpreted. <code>f</code> is called 4 times in all."},
 {k:"out",code:R`code = compile("x * 2 + 1", "<expr>", "eval")
results = []
for x in range(3):
    results.append(eval(code))
print(type(code).__name__, results)`,a:"code [1, 3, 5]",why:"<code>compile</code> turns the text into a code object (bytecode) once; <code>eval</code> then runs that bytecode three times with different values of <code>x</code>. Compile once, run many times: the same reason Python caches <code>.pyc</code> files."},
 {k:"val",q:"This tree-walking interpreter evaluates <code>2 + 3 * 4</code>. How many times is <code>ev</code> called in total?",code:R`def ev(node):
    global calls
    calls += 1
    if isinstance(node, int):
        return node
    op, a, b = node
    return ev(a) + ev(b) if op == "+" else ev(a) * ev(b)

calls = 0
result = ev(("+", 2, ("*", 3, 4)))`,a:"5",ev:"calls",why:"A tree-walking interpreter visits every node: the <code>+</code> node, 2, the <code>*</code> node, 3 and 4. That's 5 calls, and the reason such interpreters are slow: they redo this walk every time the code runs."},
 {k:"pick",q:"A stack VM runs the bytecode for <code>(2 + 3) * 4</code>. What is <code>stack</code> just before the <code>MUL</code> instruction runs?",code:R`code = [("PUSH", 2), ("PUSH", 3), ("ADD",), ("PUSH", 4), ("MUL",)]
stack = []
for ins in code:
    if ins[0] == "PUSH":
        stack.append(ins[1])
    else:
        b, a = stack.pop(), stack.pop()
        stack.append(a + b if ins[0] == "ADD" else a * b)`,o:["[2, 3, 4]","[5, 4]","[20]","[4, 5]"],a:1,why:"<code>ADD</code> pops 3 and 2 and pushes 5; then <code>PUSH 4</code> gives <code>[5, 4]</code>. <code>MUL</code> will pop both and push 20. Bytecode like this is what CPython and the JVM really run."}],
sum:`<p>A <b>compiler</b> translates the whole program before it runs; ahead-of-time compilers (C, C++, Rust, Go) produce fast machine code for one CPU and OS. An <b>interpreter</b> runs the program directly, which is portable and flexible but slower. Most real implementations sit in between: they compile to <b>bytecode</b> for a <b>virtual machine</b> (CPython, the JVM, .NET), and many add a <b>JIT</b> that compiles hot code to machine code while the program runs (HotSpot, V8, PyPy).</p><p>So "compiled or interpreted" describes an implementation, not a language. The trade-offs to remember: AOT gives fast start and predictable speed; interpretation gives portability and quick edit-run cycles; a JIT gives peak speed after warm-up, at the cost of memory and start-up time.</p>`,
gl:[["compiler","A program that translates source code into another form (machine code or bytecode) before it runs."],["interpreter","A program that executes code directly, one step at a time."],["bytecode","Compact instructions for a virtual machine rather than a real CPU."],["virtual machine (VM)","A program that executes bytecode, such as CPython's eval loop or the JVM."],["JIT (just-in-time) compiler","Compiles frequently run code to machine code while the program runs."],["ahead-of-time (AOT)","Compiled to machine code before the program is shipped or run."],["warm-up","The slow period before a JIT has compiled the hot code."]],
q:[{q:"What is bytecode, and why do so many languages compile to it instead of to machine code?",a:`<p>Bytecode is a compact, low-level instruction set for a virtual machine rather than a real CPU. Compiling to it once means the expensive work (parsing, checking) isn't repeated every run, while the same bytecode still runs on any machine that has the VM. It also gives the VM a simple form to verify, profile and JIT-compile.</p>`},
 {q:"Why does Python code often run much faster under PyPy than under CPython?",a:`<p>PyPy has a tracing JIT: it watches which loops run often and which types really appear, then compiles those paths to machine code with the type checks hoisted out. CPython interprets bytecode instruction by instruction and checks types at every step (3.13 added an experimental JIT). PyPy can be slower for short scripts (warm-up) and for code that spends its time in C extensions.</p>`}],
exr:"xb1",
vbest:{y:"d7KHAVaX_Rs",t:"Just In Time (JIT) Compilers - Computerphile",c:"Computerphile",m:"10:41"},
vmore:[["Self Compiling Compilers - Computerphile (video)","https://www.youtube.com/watch?v=lJf2i87jgFA","how a compiler can be written in the language it compiles"]]});

MORE({id:"lang.compiler",
hook:{s:`<p>You type <code>total = price * 1.2 +</code> and press run. Python stops at once with <code>SyntaxError: invalid syntax</code>, pointing at the end of that line, and runs nothing, not even the <code>print</code> on the first line of the file. When you fix it but misspell <code>totl</code> further down, that error only shows up when the line actually runs.</p>`,
 q:`How does a compiler read your text, and why do some mistakes stop everything up front while others wait?`,
 a:`a compiler is a pipeline: split the text into tokens, parse them into a tree, check the meaning, optimise, and generate code. You'll learn what each phase does and write the small versions interviewers ask for: a tokenizer, a parser and a constant folder.`},
obj:["List the compiler phases in order (lex → parse → semantic analysis → IR → optimise → code generation → link) and what each one produces","Write a tokenizer and a recursive-descent parser for arithmetic with precedence","Explain common optimisations (constant folding, dead-code elimination, inlining) and what a linker does"],
pit:["Evaluating <code>2 + 3 * 4</code> strictly left to right (20): precedence needs one grammar rule per level (expr → term → factor).","Reading numbers one character at a time, so <code>42</code> becomes the tokens 4 and 2.","Mixing up <code>int(a / b)</code> (truncates toward zero, as C and Java do) and <code>a // b</code> (floors) for negative numbers.","Expecting the parser to catch meaning errors: it checks structure; undefined names and type errors belong to semantic analysis (or, in Python, to run time)."],
mcq:[["Which phase turns the characters <code>x = 42</code> into <code>['x', '=', 42]</code>?",["Parsing","Lexing","Semantic analysis","Code generation"],1,"The lexer, also called a tokenizer, groups characters into tokens: names, numbers, symbols. The parser then arranges the tokens into a tree, and semantic analysis checks what they mean."],
 ["Python reports a <code>SyntaxError</code> before running any line of the file. Which phase found it?",["The parser","The garbage collector","The linker","The optimiser"],0,"The whole file is parsed and compiled before the first line runs. A misspelt name is only found when its line executes, because Python looks names up at run time."],
 ["What does constant folding do to <code>seconds = 60 * 60 * 24</code>?",["It computes 86400 on the first run and keeps the result","It replaces the expression with 86400 at compile time","It moves the calculation out of a loop, so that it runs once"],1,"Sub-expressions whose operands are all constants are computed once by the compiler, so the program never does that arithmetic. Moving work out of a loop is a different optimisation."],
 ["Why do Clang, Rust and Swift all use LLVM?",["LLVM parses and type-checks the source code of any language","LLVM optimises their IR and generates code for many CPUs","LLVM runs their bytecode in a virtual machine on any CPU"],1,"Writing a good optimiser and code generator is huge work. With LLVM's shared IR, a new language gets fast code for x86, ARM and more by writing only a front end: the part that parses and checks its own source code."],
 {k:"out",code:R`import re
src = "rate2 = (x1+42)*3"
tokens = re.findall(r"\d+|[A-Za-z_]\w*|\S", src)
print(len(tokens), tokens[0], tokens[-1])`,a:"9 rate2 3",why:"The regex tries numbers, then names (a letter or underscore, then word characters), then any other single non-space character. The tokens are <code>rate2 = ( x1 + 42 ) * 3</code>: 9 of them. <code>rate2</code> is one name, not a name and a number, because the name rule keeps going through digits."},
 {k:"out",code:R`code = compile("60 * 60 * 24", "<s>", "eval")
print(86400 in code.co_consts, 3600 in code.co_consts)`,a:"True False",why:"CPython's compiler folds constant expressions: the finished result 86400 is stored as a constant and the bytecode just loads it, so the multiplications never run (the in-between value 3600 never exists). This is constant folding in a real compiler."},
 {k:"val",q:"What does <code>fold(tree)</code> return?",code:R`def fold(n):
    if not isinstance(n, tuple):
        return n
    op, a, b = n[0], fold(n[1]), fold(n[2])
    if isinstance(a, int) and isinstance(b, int):
        return a + b if op == "+" else a * b
    return (op, a, b)

tree = ("+", ("*", 2, 3), ("*", "x", ("+", 1, 1)))
answer = fold(tree)`,a:["('+', 6, ('*', 'x', 2))"],ev:"answer",why:"Children are folded first. <code>2 * 3</code> becomes 6 and <code>1 + 1</code> becomes 2, but <code>x * 2</code> can't be folded because <code>x</code> is only known at run time, so the top <code>+</code> stays too."},
 {k:"pick",q:"<code>tokenize('12+3')</code> should return <code>[12, '+', 3]</code> but returns <code>[1, 2, '+', 3]</code>. Which line is wrong?",code:R`def tokenize(s):
    out, i = [], 0
    while i < len(s):
        if s[i].isdigit():
            out.append(int(s[i]))
            i += 1
        elif s[i] != " ":
            out.append(s[i]); i += 1
        else:
            i += 1
    return out`,o:["Line 4: <code>isdigit()</code> is false for the second digit, the 2","Line 5: <code>int(s[i])</code> converts one digit, not the whole number","Line 7: the <code>+</code> should be skipped in the same way as a space","Line 9: each space should be added to <code>out</code> as a token"],a:1,why:"A number token must keep consuming digits: remember <code>j = i</code>, advance <code>j</code> while <code>s[j]</code> is a digit, then append <code>int(s[i:j])</code> and set <code>i = j</code>."}],
sum:`<p>A compiler is a pipeline. The <b>lexer</b> turns characters into tokens; the <b>parser</b> builds an abstract syntax tree using a grammar (one rule per precedence level gives <code>*</code> priority over <code>+</code>); <b>semantic analysis</b> checks meaning (names, types); the program is lowered to an <b>intermediate representation</b>, <b>optimised</b> (constant folding, dead-code elimination, inlining), turned into machine code or bytecode, and finally <b>linked</b> with libraries.</p><p>In interviews these ideas appear as calculator, tokenizer and expression-parsing problems. The tools are a scanning loop for tokens, recursive descent (or shunting-yard) for precedence, and a recursive walk over the tree for evaluation and folding.</p>`,
gl:[["token","The smallest meaningful unit of source: a name, a number, an operator."],["lexer (tokenizer)","Turns a string of characters into a list of tokens."],["parser","Turns tokens into a tree that follows the grammar."],["AST","Abstract syntax tree: the program's structure without punctuation like parentheses."],["recursive descent","A parser with one function per grammar rule, calling each other."],["constant folding","Computing constant expressions at compile time."],["IR","Intermediate representation: a simple form between source and machine code, such as LLVM IR."],["linker","Joins compiled pieces and libraries into one program, resolving names across them."]],
q:[{q:"How would you evaluate an arithmetic expression with precedence and parentheses without using eval?",a:`<p>Tokenize first. Then either write a recursive-descent parser with one function per level (<code>expr</code> handles + and −, <code>term</code> handles * and /, <code>factor</code> handles numbers and parenthesised expressions), or use the shunting-yard algorithm to convert to postfix and evaluate that with a stack. Both are O(n). Watch out for multi-digit numbers, unary minus and integer division rules.</p>`},
 {q:"What is dead-code elimination? Give an example of when a compiler can apply it.",a:`<p>Removing code whose result can never be used or which can never run: an assignment to a variable that's never read, or the body of <code>if DEBUG:</code> when <code>DEBUG</code> is the constant <code>False</code>. It needs the compiler to prove there are no side effects, which is why it works best after constant folding and inlining have simplified the code.</p>`}],
exr:"xb2",
vbest:{y:"Q2UDHY5as90",t:"Creating Your Own Programming Language - Computerphile",c:"Computerphile",m:"21:15"},
vmore:[["Parsing Explained - Computerphile (video)","https://www.youtube.com/watch?v=bxpc9Pp5pZM","the parsing phase in more depth"],["Laurence Tratt's blog","https://tratt.net/laurie/blog/","essays on language design and implementation by the presenter of the video"]]});

MORE({id:"lang.typing",
hook:{s:`<p>A web form sends a quantity as the text <code>"5"</code>. In JavaScript, <code>"5" * 2</code> is <code>10</code> but <code>"5" + 2</code> is <code>"52"</code>. In Python, <code>"5" * 2</code> is <code>"55"</code> and <code>"5" + 2</code> raises <code>TypeError</code>. In Java, <code>"5" * 2</code> doesn't even compile, and <code>"5" + 2</code> is <code>"52"</code>.</p>`,
 q:`Why do three languages treat the same expression in three different ways, and when does each one tell you about the mistake?`,
 a:`typing has two separate axes: when types are checked (static or dynamic) and how willing the language is to convert values silently (strong or weak). You'll place languages on both axes, and see what Python's type hints do and don't do.`},
obj:["Tell static from dynamic typing (when types are checked) and strong from weak typing (how much implicit conversion happens)","Place Python, JavaScript, Java, C, Go and Rust on both axes and predict what mixed-type expressions do","Explain what type hints, type inference and structural typing (Protocols) add, and that hints aren't enforced at run time"],
pit:["Treating \"dynamic\" and \"weak\" as the same thing: Python is dynamic but strong.","Thinking type hints are checked while the code runs; only tools such as mypy or pyright check them.","Forgetting that <code>bool</code> is a subclass of <code>int</code> in Python, so <code>isinstance(True, int)</code> is True.","Believing static typing means writing every type by hand: inference (Go, Rust, TypeScript, Kotlin) fills most of them in."],
mcq:[["Python is…",["static and strong","dynamic and strong","dynamic and weak","static and weak"],1,"Types are checked as the code runs (dynamic), and Python refuses most implicit conversions such as <code>\"5\" + 2</code> (strong)."],
 ["In JavaScript, <code>'1' + 1</code> gives <code>'11'</code>. Which property does that show?",["Dynamic typing","Weak typing","Type inference"],1,"JavaScript silently converted the number to a string. Python raises a TypeError here and makes you convert explicitly, so it's strongly typed. But it's just as dynamic: that word only says that types are checked while the program runs."],
 ["<code>def add(a: int, b: int) -> int</code> is called as <code>add('a', 'b')</code>. What happens when it runs?",["It raises a <code>TypeError</code>: the arguments don't match the hints","It returns <code>'ab'</code>: the hints aren't checked at run time","It raises a <code>ValueError</code>: <code>'a'</code> can't be converted to an int"],1,"Hints neither check nor convert anything at run time: they're stored in <code>__annotations__</code> and otherwise ignored by the interpreter. A static checker (mypy, pyright) would flag the call before you run it."],
 ["Go interfaces and Python Protocols accept any type that has the right methods, whatever it inherits from. That's called…",["nominal typing","structural typing","gradual typing"],1,"Structural typing matches by shape. Nominal typing (Java classes and interfaces) requires the type to declare the relationship by name. Gradual typing means that you can add type hints to a dynamic language bit by bit."],
 {k:"out",code:R`x = 5
print(type(x).__name__, end=" ")
x = "five"
print(type(x).__name__, end=" ")
print(isinstance(True, int), "5" * 2)`,a:"int str True 55",why:"Names have no type in Python; values do, so <code>x</code> can refer to an int and then a str. <code>bool</code> is a subclass of <code>int</code>. <code>\"5\" * 2</code> repeats the string; it doesn't convert it to a number."},
 {k:"out",code:R`def add(a: int, b: int) -> int:
    return a + b

print(add("4", "2"), add([1], [2]), add.__annotations__["return"].__name__)`,a:"42 [1, 2] int",why:"The hints say int, but nothing checks them at run time: strings concatenate to <code>\"42\"</code> and lists concatenate too. The hints are just stored in <code>__annotations__</code> for tools to read."},
 {k:"pick",q:"Which line raises a <code>TypeError</code>?",code:R`a = "3" * 2
b = [0] * 3
c = "3" + str(2)
d = "3" + 2
e = 3 + True`,o:["line 1","line 2","line 3","line 4","line 5"],a:3,why:"Repetition (<code>str * int</code>, <code>list * int</code>) is defined, an explicit <code>str(2)</code> is fine, and <code>True</code> is an int (1). Only <code>\"3\" + 2</code> asks Python to mix a string and a number, and strong typing refuses."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def kind(v):
    if isinstance(v, bool):
        return "bool"
    if isinstance(v, int):
        return "int"
    return type(v).__name__

answer = [kind(1), kind(True), kind(1.0)]`,a:["['int', 'bool', 'float']"],ev:"answer",why:"The <code>bool</code> check must come first: <code>isinstance(True, int)</code> is also True, so testing int first would label True as an int."}],
sum:`<p>Typing has two independent axes. <b>Static vs dynamic</b> is <i>when</i> types are checked: before the program runs (Java, Go, Rust, C) or as it runs (Python, JavaScript, Ruby). <b>Strong vs weak</b> is <i>how strictly</i>: whether the language converts values silently (JavaScript's <code>\"1\" + 1</code>) or refuses (Python's <code>TypeError</code>). Python is dynamic and strong; JavaScript is dynamic and weak; C is static but fairly weak.</p><p>Modern languages blur the lines. Type <b>inference</b> gives static checking without writing every type. <b>Gradual typing</b> (Python hints, TypeScript) adds optional static checks to dynamic languages, checked by tools rather than at run time. <b>Structural typing</b> (Go interfaces, Python Protocols) matches types by the methods they have.</p>`,
gl:[["static typing","Types are checked before the program runs, usually by the compiler."],["dynamic typing","Types belong to values and are checked while the program runs."],["strong typing","Few implicit conversions; mixing incompatible types is an error."],["weak typing","The language converts values implicitly to make an operation work."],["type inference","The compiler works out types you didn't write."],["gradual typing","Optional type annotations in a dynamic language, checked by a separate tool."],["structural typing","Types are compatible if they have the same shape (methods, fields)."],["nominal typing","Types are compatible only through declared names and inheritance."]],
q:[{q:"What is type inference? Does it make a language dynamically typed?",a:`<p>Type inference is the compiler deducing types you didn't write, for example <code>x := 5</code> in Go or <code>let v = Vec::new()</code> in Rust. The language is still statically typed: every expression has a fixed type known at compile time, and mismatches are compile errors. Inference only removes the need to write the types out.</p>`},
 {q:"What does gradual typing mean, and how does Python support it?",a:`<p>Gradual typing lets you add types to a dynamic program a bit at a time; unannotated code is treated as <code>Any</code> and isn't checked. Python supports it with annotations (PEP 484), the <code>typing</code> module, and external checkers such as mypy and pyright. The interpreter ignores the hints, so they catch bugs before running and document intent, but they don't protect you at run time; libraries such as Pydantic add run-time validation when you need it.</p>`}],
exr:"xb3",
vbest:{y:"kSXZHRsWXfU",t:"Python's type system explained: Static vs dynamic typing | Guido van Rossum and Lex Fridman",c:"Lex Clips",m:"26:53"},
vmore:[["PEP 483: The Theory of Type Hints","https://peps.python.org/pep-0483/","Guido van Rossum's explanation of gradual typing"],["PEP 484: Type Hints","https://peps.python.org/pep-0484/","the proposal that brought hints to Python"]]});

MORE({id:"lang.paradigms",
hook:{s:`<p>Three teammates each implement "give 10% off every item over 20 euros". One writes a loop that changes the price list in place. One adds a <code>Cart.apply_discount()</code> method. One writes <code>[p * 0.9 if p > 20 else p for p in prices]</code>. A week later, customers complain that the checkout page shows prices discounted twice.</p>`,
 q:`Which style made the double discount possible (an object prevents it only if its method checks), and how do you choose a style for a piece of code?`,
 a:`procedural, object-oriented, functional and declarative code each organise data and change differently. You'll learn what each style is good at, what a pure function is, and why avoiding shared mutable state prevents bugs like this one.`},
obj:["Describe procedural, object-oriented, functional and declarative programming, with a typical language and use for each","Write pure functions and use higher-order functions (map, filter, reduce, composition) instead of mutation","Choose a paradigm for a problem and explain the trade-offs (shared state, testability, concurrency)"],
pit:["Calling a function pure when it reads or changes a global, mutates an argument, or does I/O.","Mutating an argument the caller still uses, as the in-place discount loop did.","Forcing one paradigm everywhere: a three-class hierarchy for a three-line function, or deep recursion where a loop is clearer (Python has no tail-call optimisation)."],
mcq:[["Which of these is a pure function?",["<code>def add_item(cart, x): cart.append(x)</code>","<code>def total(prices): return sum(prices)</code>","<code>def log(msg): print(msg)</code>","<code>def now(): return time.time()</code>"],1,"A pure function's result depends only on its arguments and it changes nothing outside itself. The others mutate an argument, do I/O, or depend on the clock."],
 ["<code>SELECT name FROM users WHERE age &gt; 30</code> is an example of which style?",["Procedural","Declarative","Object-oriented"],1,"Declarative code says what you want, not how to get it. SQL describes the result; the database decides how to find it (which index, which join order)."],
 ["Why do functional ideas help with concurrency?",["Pure functions are spread over the CPU cores automatically","Immutable data can be shared between threads without locks","A pure function locks its arguments for as long as it runs"],1,"Data races need shared data that someone writes. If values never change after creation, threads can read them freely, and nobody has to lock anything. Splitting the work between the threads is still your job."],
 ["What is a higher-order function?",["A function that takes or returns another function","A function that calls itself with a smaller input","A function that is defined inside another function"],0,"<code>map</code>, <code>filter</code>, <code>sorted(key=...)</code> and decorators are all higher-order functions. A function that calls itself is recursive, and one defined inside another is a nested function."],
 {k:"out",code:R`from functools import reduce
prices = [10, 25, 40]
discounted = list(map(lambda p: p * 0.5, filter(lambda p: p > 20, prices)))
total = reduce(lambda acc, p: acc + p, discounted, 0)
print(discounted, total, prices)`,a:"[12.5, 20.0] 32.5 [10, 25, 40]",why:"<code>filter</code> keeps 25 and 40, <code>map</code> halves them, and <code>reduce</code> folds them into a sum starting from 0. The original list is untouched: each step builds a new value instead of changing the old one."},
 {k:"out",code:R`def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

a, b = make_counter(), make_counter()
a(); a()
print(a(), b())`,a:"3 1",why:"Each call to <code>make_counter</code> creates a new <code>count</code> that only its own <code>step</code> can see: a closure holding private state, like a tiny object. <code>a</code> has been called three times, <code>b</code> once."},
 {k:"pick",q:"What is <code>paid</code>?",code:R`def apply_discount(prices):
    for i in range(len(prices)):
        prices[i] = prices[i] * 0.9
    return prices

cart = [100]
shown = apply_discount(cart)
paid = apply_discount(cart)`,o:["[90.0]","[81.0]","[100]"],a:1,why:"The function changes the caller's list and returns that same list. The second call discounts the already discounted price: 100 → 90 → 81, and <code>shown</code> is that same list, so it says 81 too. A pure version returns a new list: <code>[p * 0.9 for p in prices]</code>."},
 {k:"val",q:"What is <code>answer</code>?",code:R`from functools import reduce

def pipe(*fns):
    return lambda x: reduce(lambda acc, f: f(acc), fns, x)

inc = lambda x: x + 1
dbl = lambda x: x * 2
answer = pipe(inc, dbl)(3)`,a:"8",ev:"answer",why:"<code>pipe</code> applies the functions left to right: <code>inc(3)</code> is 4, then <code>dbl(4)</code> is 8. Composition builds new behaviour from small pure functions."}],
sum:`<p><b>Procedural</b> code is a sequence of steps that update state. <b>Object-oriented</b> code bundles state with the methods that guard it. <b>Functional</b> code builds results from pure functions and immutable values, using higher-order functions to compose behaviour. <b>Declarative</b> code (SQL, HTML, Terraform) describes the result and leaves the steps to an engine.</p><p>Most languages, Python included, are multi-paradigm, so the skill is choosing. Objects suit long-lived things with rules (an account, a connection). Pure functions suit data transformations: they are easy to test, safe to reuse and safe to share between threads. Shared mutable state, as in the double-discount bug, is the common source of trouble in every style.</p>`,
gl:[["procedural","Programming as a sequence of steps and procedures that change state."],["object-oriented","Programming with objects that combine state and behaviour."],["functional","Programming with pure functions, immutable data and functions as values."],["declarative","Describing the result you want and letting the system work out how."],["pure function","Returns a result that depends only on its inputs and has no side effects."],["side effect","Any change a function makes outside returning a value: mutation, I/O, globals."],["higher-order function","A function that takes or returns a function."],["closure","A function that remembers variables from the scope where it was created."]],
q:[{q:"Compare object-oriented and functional programming. When would you pick each?",a:`<p>OOP organises code around objects that own state and expose behaviour; it suits domains with long-lived entities and rules (accounts, game characters, UI widgets) and makes polymorphism natural. Functional programming organises code around transformations of immutable data; it suits pipelines, calculations and concurrent code, and pure functions are easy to test. Real systems mix them: objects at the boundaries and for stateful resources, pure functions inside for the logic.</p>`},
 {q:"A drawing program knows three shapes and can draw and measure them. Would you write a class per shape, or a function per job?",a:R`<p>That depends on what will grow: the number of shapes, or the number of jobs. I picture a table with a row for each shape and a column for each job.</p><p><b>Classes</b> cut it by rows. A new shape is one new class, and nothing else changes. But for a new job, say "export", I have to open every class.</p><p><b>Functions</b> cut it by columns. <code>area(shape)</code> has a case for each shape. A new job is one new function. But for a new shape, I have to go through all the functions, and plain Python doesn't warn me if I forget one.</p><p>So if users can invent shapes of their own, I take classes. A compiler is the opposite: its language has a fixed set of parts, such as loops and calls, but new checks and optimisations keep coming. There I'd take functions.</p>`,f:[["You chose functions, and now a fourth shape comes. How do you make sure that you don't forget one?","I let a tool look. Rust's compiler refuses a <code>match</code> that doesn't cover every case, and in Python a type checker can do that. Without such a tool, the last case raises an error instead of quietly returning <code>None</code>. And a test calls every function with every shape."],["Shapes and jobs both keep growing. What then?","With plain classes or plain functions, one of the two stays expensive. That's known as the expression problem. A mixture helps: each shape has a single method that returns its outline as points, and drawing and exporting are functions that need nothing but these points. Its limit: for some jobs the points aren't enough, for example for the exact area of a circle."]]}],
exr:"xb4",
vbest:{y:"sqV3pL5x8PI",t:"Programming Paradigms - Computerphile",c:"Computerphile",m:"10:44"},
vmore:[["Functional Programming & Haskell - Computerphile (video)","https://www.youtube.com/watch?v=LnX3B9oaKzw","the functional style in a language built for it"]]});

MORE({id:"lang.memory",
hook:{s:`<p>A recursive function that walks a folder tree works fine on your laptop. In production it meets a folder nested 20,000 levels deep (a sync bug created it) and crashes with <code>RecursionError</code>. A version that keeps a list of folders still to visit handles the same tree without trouble, though the machine has gigabytes free either way.</p>`,
 q:`Why does the recursive version run out of room when the computer has plenty of memory?`,
 a:`programs use two kinds of memory: a small, fast stack of function frames and a large heap for objects. You'll learn what lives where, why recursion depth is limited, and how C, garbage-collected languages and Rust each free heap memory.`},
obj:["Explain what goes on the stack (frames: locals, arguments, return address) and what goes on the heap, and why stack allocation is cheap","Replace deep recursion with an explicit stack to avoid a stack overflow","Compare manual memory management, garbage collection, reference counting and Rust's ownership"],
pit:["Thinking Python keeps small values on the stack: every Python object lives on the heap, and frames only hold references.","Recursing over input whose depth you don't control (user data, file trees, linked lists) and hitting the recursion limit.","Returning a pointer to a local variable in C: its stack frame is reused after the function returns.","Raising <code>sys.setrecursionlimit</code> very high instead of fixing the algorithm, which can crash the interpreter itself."],
mcq:[["What is stored in a stack frame?",["The lists and dicts that the function creates, until it returns","The function's arguments, local variables and return address","The machine code of the function and of those it calls"],1,"Each call pushes a frame; returning pops it. In Python the local variables are only references: the objects themselves live on the heap. The machine code is stored once, outside the stack, however often the function is called."],
 ["Why is allocating on the stack so fast?",["The stack is kept in the registers of the CPU","Reserving space only means moving one pointer","The compiler reserves the space before the program runs"],1,"Stack allocation is pointer arithmetic, the memory is almost always in cache, and returning frees the whole frame at once. Heap allocation must find a free block, and someone must free it later."],
 ["Which approach has the compiler insert the frees, with no garbage collector running?",["Rust's ownership","Java's G1 collector","CPython's reference counting","C's malloc and free"],0,"Rust knows at compile time where each owner goes out of scope and drops the value there. In C the programmer writes <code>free</code>; Java and CPython decide at run time."],
 ["A C function returns <code>&amp;x</code>, where <code>x</code> is one of its local variables. What's wrong?",["Nothing: C moves <code>x</code> to the heap, as its address is still used","The pointer dangles: the frame of <code>x</code> is gone after the return","The memory leaks: the caller has no way to free <code>x</code> any more"],1,"The next function call can overwrite that frame, and reading through the pointer is undefined behaviour. Nothing leaks, but C doesn't move a local variable to the heap by itself: allocate it there, or let the caller pass a buffer."],
 {k:"out",code:R`def depth(n):
    if n == 0:
        return 1
    return 1 + depth(n - 1)

try:
    depth(100000)
    print("ok")
except RecursionError:
    print("too deep", depth(500))`,a:"too deep 501",why:"Each call adds a frame; CPython stops at about 1000 frames with <code>RecursionError</code>, long before memory runs out. <code>depth(500)</code> fits and returns 501 (one for each n from 500 down to 0)."},
 {k:"out",code:R`nested = [1, [2, [3, [4]]]]
stack, total, steps = [nested], 0, 0
while stack:
    x = stack.pop()
    steps += 1
    if isinstance(x, list):
        stack.extend(x)
    else:
        total += x
print(total, steps)`,a:"10 8",why:"The list <code>stack</code> lives on the heap and can grow as large as memory allows, so depth no longer matters. It pops 4 lists and 4 numbers (8 steps) and adds 1 + 2 + 3 + 4."},
 {k:"val",q:"What is the deepest the call stack gets?",code:R`trace = ["call main", "call load", "ret", "call save", "call write", "ret", "ret", "ret"]
depth = best = 0
for ev in trace:
    depth += 1 if ev.startswith("call") else -1
    best = max(best, depth)
answer = best`,a:"3",ev:"answer",why:"main (1) → load (2), back to 1 → save (2) → write (3). The peak is 3 frames: main, save, write."},
 {k:"pick",q:"Where do the two lists live, and are <code>a</code> and <code>b</code> the same list?",code:R`def make():
    data = [1, 2, 3]
    return data

a = make()
b = make()`,o:["On make's stack frame; the same list","On the heap; two different lists","On the heap; the same list","On the stack; two different lists"],a:1,why:"Each call creates a new list object on the heap; the frame only holds the name <code>data</code>. Returning hands the reference out, so the list survives after the frame is gone."}],
sum:`<p>The <b>stack</b> holds one frame per active function call: arguments, locals and the return address. Allocation is just moving a pointer and frames vanish on return, which makes it fast, but it's small (megabytes) and per thread, so very deep recursion overflows it. The <b>heap</b> holds objects whose size or lifetime isn't known in advance; it's large and shared, but allocation is slower and the memory must be freed somehow.</p><p>Languages differ in how they free the heap: <b>manually</b> (C's malloc/free: fast but error-prone), with <b>reference counting</b> (CPython, Swift), with a <b>tracing garbage collector</b> (Java, Go, JavaScript), or with <b>ownership</b> checked by the compiler (Rust). When recursion depth depends on the input, use an explicit stack: a list on the heap.</p>`,
gl:[["stack","Per-thread memory of call frames, allocated and freed in last-in, first-out order."],["heap","Memory for objects whose size or lifetime isn't known at compile time."],["stack frame","One function call's arguments, locals and return address."],["stack overflow","Running out of stack space, usually from too-deep recursion."],["allocator","The code that hands out and takes back blocks of heap memory."],["dangling pointer","A pointer to memory that has been freed or reused."],["memory leak","Memory that is never freed although the program no longer needs it."]],
q:[{q:"What causes a stack overflow, and how do you fix it in a recursive algorithm?",a:`<p>Each call uses a frame on a fixed-size stack, so recursion whose depth grows with the input (a long linked list, a deep tree, a DFS over a big graph) eventually runs out; Python raises <code>RecursionError</code> at about 1000 frames. Fixes: rewrite with an explicit stack or queue (a list on the heap), turn tail recursion into a loop, or change the algorithm (for example process the smaller half recursively and loop on the bigger one, as in quicksort).</p>`}],
exr:"xb5",
vbest:{y:"_8-ht2AKyH4",t:"Pointers and dynamic memory - stack vs heap",c:"mycodeschool",m:"17:26"},
vmore:[["Dynamic memory allocation in C (video)","https://www.youtube.com/watch?v=xDVC3wKjS64","malloc, calloc, realloc and free, from the same series"],["Introduction to pointers in C/C++ (video)","https://www.youtube.com/watch?v=h-HBipu_1P0","start here if pointers are new"]]});

MORE({id:"lang.gc",
hook:{s:`<p>A Java pricing service answers in 2 ms, except a few times an hour when a request takes 300 ms, though nothing about those requests is special. The slow ones line up exactly with "GC pause" lines in the logs. Meanwhile, in a Python app, a set of objects that point at each other keeps memory busy for a while after every variable holding them is gone.</p>`,
 q:`What is the garbage collector doing during those pauses, and why can objects that point at each other outlive the variables that held them?`,
 a:`a garbage collector frees heap objects that nothing can reach any more. You'll learn reference counting and its cycle problem, mark-and-sweep from roots, the generational trick, and the pause, throughput and memory trade-offs collectors make.`},
obj:["Explain reachability from roots and how mark-and-sweep frees unreachable objects","Explain reference counting, why cycles leak under it, and how CPython adds a cycle collector","Describe generational, copying and concurrent collectors and their pause, throughput and memory trade-offs"],
pit:["Thinking <code>del x</code> frees the object: it removes one reference, and the object goes only when nothing reaches it.","Believing reference counting alone handles cycles.","Assuming a garbage collector means no leaks: anything still reachable (a growing global cache, listeners never removed) is never collected.","Relying on <code>__del__</code> or finalizers to close files or connections at a known time; use <code>with</code>."],
mcq:[["In a tracing collector, which objects are live?",["Those that the program has used since the last collection","Those that can be reached from the roots through references","Those that at least one other object still points to"],1,"Live means reachable: following references from a root (a stack variable, a global, a register) leads to the object. Everything else can never be used again, so it can be freed, even two objects that still point at each other."],
 ["Why can't pure reference counting free two objects that only point at each other?",["Each keeps the other's count at one, so neither reaches zero","Each is a root for the other, so both stay reachable","Only references from variables are counted, so these two aren't noticed"],0,"Every reference counts, also one from another object. So both counts stay at 1, although no variable reaches these two. CPython runs a separate cycle detector for this. Tracing collectors don't have the problem: they start from roots such as variables, and never get to these two."],
 ["What is the generational hypothesis?",["Objects that were created together die together","Most objects are garbage soon after they're created","The longer an object has lived, the sooner it will die"],1,"Temporaries and request data die quickly, so collecting the young generation often is cheap and frees a lot: only the few survivors have to be copied. An object that has already lived long will probably go on living."],
 ["A service has strict latency limits. Which collector property matters most?",["High throughput, so that the GC uses little CPU in total","Short pauses, even if the GC uses more CPU in total","Low memory use, so that the heap stays as small as possible"],1,"Concurrent collectors such as ZGC do most of their work alongside the program, trading some CPU and memory for pauses of a millisecond or less. A collector tuned for throughput uses less CPU in total, but stops the program for longer."],
 {k:"out",code:R`refs = {"A": ["B"], "B": ["C"], "C": [], "D": ["E"], "E": ["D"]}
roots = ["A"]
marked, todo = set(), list(roots)
while todo:
    o = todo.pop()
    if o not in marked:
        marked.add(o)
        todo.extend(refs[o])
print(sorted(set(refs) - marked))`,a:"['D', 'E']",why:"Marking from the root A reaches B and then C. D and E point at each other but nothing reaches them from a root, so the sweep frees both: tracing handles cycles naturally."},
 {k:"out",code:R`import sys
a = []
b = a
c = [a, a]
print(sys.getrefcount(a) - 1)`,a:"4",why:"The list is referenced by the names <code>a</code> and <code>b</code> and twice from inside <code>c</code>: 4. <code>getrefcount</code> reports one more, for its own argument, which the <code>- 1</code> removes."},
 {k:"val",q:"The variables holding A and C go away. Which objects does reference counting free?",code:R`count = {"A": 2, "B": 1, "C": 1}   # A: a variable and B; B: A; C: a variable
freed = []
for o in ["A", "C"]:
    count[o] -= 1
    if count[o] == 0:
        freed.append(o)
answer = freed`,a:["['C']","C"],ev:"answer",why:"C drops to 0 and is freed. A drops to 1, because B still points at it, and B is still pointed at by A. The pair is unreachable but never freed: a reference cycle leak."},
 {k:"pick",q:"This service's memory grows forever, although Python has a garbage collector. Why?",code:R`cache = {}

def handle(req_id, payload):
    cache[req_id] = payload
    return len(payload)`,o:["The payloads and <code>cache</code> form a cycle, which Python can't free","Every payload stays reachable through the global <code>cache</code>","<code>len(payload)</code> leaves an extra reference to each payload","A dict only frees its values when you call <code>gc.collect()</code>"],a:1,why:"A collector only frees what's unreachable, and a global dict that only grows keeps everything alive. Bound it (an LRU cache with a maximum size) or remove entries when they are done. A payload that nothing else uses is then freed at once, without <code>gc.collect()</code>."}],
sum:`<p>A garbage collector frees heap objects the program can no longer reach. <b>Reference counting</b> (CPython, Swift) frees an object the moment its count hits zero, which is predictable, but it can't free cycles on its own. <b>Tracing</b> collectors start from the roots, mark everything reachable and free the rest; <b>copying</b> and <b>compacting</b> variants also remove fragmentation and make allocation a pointer bump.</p><p>Production collectors are <b>generational</b> (most objects die young) and often <b>concurrent</b>, trading CPU and spare memory for shorter pauses. Collection removes whole classes of bugs (use-after-free, double free), but not leaks: anything you keep reachable stays.</p>`,
gl:[["root","A starting point for reachability: stack variables, globals, registers."],["reachable","Can be found by following references from a root."],["mark and sweep","Mark every reachable object, then free all unmarked ones."],["reference counting","Each object counts the references to it and is freed at zero."],["generational GC","Collects young objects often and old objects rarely."],["copying collector","Copies live objects to a fresh area, leaving the old area free in one piece."],["GC pause","Time the program is stopped while the collector works."]],
q:[{q:"What's the difference between reference counting and tracing garbage collection?",a:`<p>Reference counting updates a counter on every reference change and frees an object as soon as its count hits zero: memory is reclaimed promptly and predictably, but every assignment costs a little and cycles are never freed without extra help. Tracing collectors do little or nothing on assignment (generational and concurrent ones run a short write barrier). From time to time they find everything reachable from the roots and free the rest. That handles cycles and usually costs less per assignment, but it needs pauses or concurrent machinery, and spare memory.</p>`},
 {q:"A Java service slowly runs out of memory. Long before it crashes, it's ten times slower, and the processor is at 100%. Why?",a:"<p>Because the garbage collector works more and more for less and less room. When memory is nearly full, quick rounds are no longer enough. A full round goes through everything that's still alive and frees only the rest. So the more is alive, the longer it takes, and the sooner the next one has to come.</p><p>An example with 1,000 MB of memory, 100 MB of new objects a second, and 1 ms of work for each MB that's alive:</p><table><tr><th>alive (MB)</th><th>the program runs</th><th>then the collector runs</th></tr><tr><td>500</td><td>5 s</td><td>0.5 s</td></tr><tr><td>900</td><td>1 s</td><td>0.9 s</td></tr><tr><td>980</td><td>0.2 s</td><td>0.98 s</td></tr></table><p>It crashes only when hardly any room is left. I don't wait for that. I set an alarm on two numbers: the memory still in use after a full round, and the collector's share of the time.</p>",f:[["You double the memory. Is the problem solved?","If it's a leak, only for a while. If the service really needs 900 MB, yes: with 2,000 MB, it runs for 11 seconds between two full rounds instead of one, and the collector's share falls from 47% to about 8%. So first I look at the memory after each full round: does it keep growing, or does it stay at one level?"],["Would you rather let it crash earlier?","Often, yes: a server that is ten times slower still gets its share of the requests, and all of them wait. If it's started again, its memory is empty, and meanwhile the others take over. So the health check should fail when the collector takes, say, half of the time. But never restart all servers at once."]]}],
exr:"xb6",
vbest:{y:"c32zXYAK7CI",t:"Garbage Collection (Mark & Sweep) - Computerphile",c:"Computerphile",m:"16:22"},
vmore:[["Rust and RAII Memory Management - Computerphile (video)","https://www.youtube.com/watch?v=pTMvh6VzDls","the alternative: freeing memory without a collector"]]});

MORE({id:"lang.c",
hook:{s:`<p>A login program copies the username into a 16-byte buffer with <code>strcpy</code>. Someone types a 40-character name. The program doesn't crash. It quietly overwrites the variable stored right after the buffer, the one that says whether the user is an administrator.</p>`,
 q:`How can writing a long string change a completely different variable?`,
 a:`in C, memory is one big array of bytes and a pointer is just an index into it. You'll learn pointers, arrays as pointer arithmetic, C strings, struct layout and malloc/free, and the memory bugs they make possible.`},
obj:["Explain pointers (<code>&amp;</code>, <code>*</code>), arrays as pointer arithmetic (<code>a[i]</code> is <code>*(a + i)</code>) and null-terminated strings","Model C memory in Python: read and write values at addresses, follow pointers, pack structs","Name the classic memory bugs (overflow, use-after-free, double free, leak, null dereference) and how they're prevented"],
pit:["Forgetting the terminating zero byte when sizing a string buffer: \"hello\" needs 6 bytes.","Using memory after <code>free</code>, or freeing it twice.","Assuming a struct's size is the sum of its fields: the compiler adds padding to align each field.","Copying without a bounds check (<code>strcpy</code>, <code>gets</code>) instead of passing the buffer size (<code>snprintf</code>, <code>fgets</code>; <code>strncpy</code> also takes a size, but leaves out the ending zero byte when the text fills the buffer)."],
mcq:[["<code>int a[4]</code> starts at address 1000, and an int is 4 bytes. What is the address of <code>a[3]</code>?",["1003","1012","1016","1004"],1,"<code>a[i]</code> is at <code>base + i * sizeof(element)</code>: 1000 + 3 × 4 = 1012. That's why indexing an array is O(1)."],
 ["How many bytes does the C string <code>\"cat\"</code> occupy?",["3: one byte for each letter","4: the letters and a zero byte at the end","7: the letters and a 4-byte length in front"],1,"C strings have no stored length; functions like <code>strlen</code> walk until they find the 0 byte."],
 ["What is a use-after-free?",["Following a pointer to memory that was already released","Releasing the same block of memory for a second time","Losing the last pointer to memory that is still allocated"],0,"The allocator may have handed those bytes to another object, so the program reads garbage or corrupts someone else's data. Attackers exploit exactly this. Releasing memory twice is a double free, and losing the last pointer to it is a leak."],
 ["Why is a buffer overflow a security problem rather than just a crash?",["The long input fills up the memory, so other programs stop working","The extra bytes can overwrite an admin flag or a return address","The extra bytes land in the memory of another program and change it"],1,"C doesn't check bounds, so the extra bytes go on into the neighbouring memory of the same program. Overwriting a saved return address can redirect execution into attacker-chosen code; overwriting a flag can grant access."],
 {k:"out",code:R`import struct
data = struct.pack("<HiB", 1, -2, 3)
print(len(data), data[0], data[2])`,a:"7 1 254",why:"<code>&lt;</code> means little-endian with no padding: a 2-byte unsigned short (01 00), a 4-byte int (-2 is fe ff ff ff in two's complement) and one byte (03). That's 7 bytes; byte 0 is 1 and byte 2 is 0xfe = 254."},
 {k:"out",code:R`mem = bytearray(b"hi\x00there\x00")
p = 3
n = 0
while mem[p + n] != 0:
    n += 1
print(n, mem[p:p + n].decode())`,a:"5 there",why:"This is <code>strlen</code>: start at the pointer (index 3) and count bytes until the zero terminator. Two strings share one buffer, separated by zero bytes."},
 {k:"val",q:"Following pointers: what is <code>answer</code>?",code:R`mem = {100: 200, 200: 300, 300: 42}
p = 100
for _ in range(3):
    p = mem[p]
answer = p`,a:"42",ev:"answer",why:"Each step reads the value stored at address <code>p</code> and uses it as the next address: 100 → 200 → 300 → 42, as <code>***p</code> would in C."},
 {k:"pick",q:"Bytes 0–3 hold the name and byte 4 holds the admin flag. After the second copy, what is <code>mem[4]</code>?",code:R`mem = bytearray(8)

def c_strcpy(dst, src):
    for i, ch in enumerate(src):
        mem[dst + i] = ch
    mem[dst + len(src)] = 0

c_strcpy(0, b"bob")
c_strcpy(0, b"mallory")`,o:["0","111, the letter o","114, the letter r","An IndexError"],a:1,why:"Nothing checks that the name fits in 4 bytes. \"mallory\" fills bytes 0–6 (the 0 terminator goes in byte 7), so byte 4, the flag, now holds 'o' = 111, which is non-zero: true. That's a buffer overflow."}],
sum:`<p>C works directly with memory. A <b>pointer</b> holds an address; <code>&amp;x</code> takes an address and <code>*p</code> reads or writes what's there. Arrays are contiguous, so <code>a[i]</code> is simply <code>*(a + i)</code>, and strings are byte arrays ending in a zero byte. Structs lay fields out in order, with padding for alignment. Heap memory comes from <code>malloc</code> and must be given back with <code>free</code> exactly once.</p><p>Nothing checks bounds or lifetimes, so mistakes become <b>buffer overflows</b>, <b>use-after-free</b>, <b>double frees</b>, <b>leaks</b> and <b>undefined behaviour</b>, the root of most serious security bugs in C and C++ code. That's why memory-safe languages are recommended for new code, and why knowing C explains what every other language does underneath.</p>`,
gl:[["pointer","A variable holding a memory address."],["dereference","Follow a pointer to the value at its address (<code>*p</code>)."],["pointer arithmetic","Adding to a pointer moves it by whole elements: <code>p + 1</code> is the next element."],["null terminator","The zero byte that marks the end of a C string."],["padding","Unused bytes the compiler inserts so struct fields are aligned."],["buffer overflow","Writing past the end of a buffer into neighbouring memory."],["undefined behaviour","Code whose effect the C standard doesn't define; the compiler may assume it never happens."]],
q:[{q:"What's the difference between an array and a pointer in C?",a:`<p>An array is a block of elements with a fixed size known to the compiler (<code>sizeof(a)</code> gives the whole block); a pointer is a variable holding one address (<code>sizeof(p)</code> is 8 on 64-bit). In most expressions an array "decays" to a pointer to its first element, which is why <code>a[i]</code> and <code>p[i]</code> look the same, and why a function receiving an array can't know its length unless you pass it.</p>`},
 {q:"What is undefined behaviour in C, and why does it matter?",a:`<p>Undefined behaviour is code whose result the standard doesn't define: out-of-bounds access, signed integer overflow, use-after-free, dereferencing null. The compiler may assume it never happens and optimise accordingly, so the program can do anything: appear to work, crash, or have a safety check removed. It matters because bugs become unpredictable and exploitable; sanitizers (ASan, UBSan) help find them.</p>`}],
exr:"xb7",
vbest:{y:"XISnO2YhnsY",t:"Pointers - CS50 Shorts",c:"CS50",m:"29:18"},
vmore:[["CS50x Lecture 4: Memory (video)","https://www.youtube.com/watch?v=kcRdFGbzR1I","the full lecture: pointers, malloc, valgrind"],["CS50x Lecture 4 notes","https://cs50.harvard.edu/x/2025/notes/4/","the lecture as notes with code"]]});

MORE({id:"lang.go",
hook:{s:`<p>Your Python service must make 10,000 slow calls to a partner API. One thread per call runs the server out of memory; switching to asyncio means rewriting everything with <code>async</code> and <code>await</code>. A teammate rewrites it in Go with plain blocking code and <code>go fetch(url)</code> for each call, and it handles all 10,000 at once on a small machine.</p>`,
 q:`How can Go run 10,000 blocking calls at once without threads eating all the memory?`,
 a:`Go's goroutines are tiny threads scheduled by the Go runtime, and channels pass values between them. You'll learn goroutines, channels and select, Go's errors-as-values style, and why so much cloud tooling is written in Go.`},
obj:["Explain goroutines (cheap, runtime-scheduled, with growable stacks) and channels (typed pipes: \"share memory by communicating\")","Model Go patterns in Python: buffered channels, worker pools, fan-out/fan-in, errors as return values","Explain Go's design choices: explicit errors, implicitly satisfied interfaces, static binaries, garbage collection, fast compiles"],
pit:["Starting goroutines with no way to stop them: one blocked forever on a channel is a leak.","Throwing errors away with <code>v, _ := f()</code>, or using <code>v</code> before checking <code>err</code>.","Sending on a closed channel (it panics), or closing a channel from the receiving side.","Letting <code>main</code> return before the goroutines finish: wait with a <code>sync.WaitGroup</code> or channels."],
mcq:[["Why are goroutines cheaper than OS threads?",["They share a single stack, so a new goroutine needs no memory","Their stacks start small, and the Go runtime switches between them","They run one at a time, so the kernel has nothing to switch"],1,"An OS thread reserves a large fixed stack, and every switch goes through the kernel. A goroutine starts with a few KB of stack, which grows when needed, and the Go scheduler spreads many goroutines over a few OS threads, so they can also run in parallel. A program can have hundreds of thousands of them."],
 ["What does \"share memory by communicating\" mean?",["Keep the data in a global variable and protect it with a lock","Send the data over a channel, so one goroutine owns it at a time","Send a message to the others when the shared data has changed"],1,"Instead of several goroutines touching one variable under a lock, the value is sent over a channel and the receiver becomes its owner."],
 ["How does a Go function report failure?",["By throwing an exception that the caller catches","By returning an error value along with the result","By setting a global error variable that the caller reads"],1,"<code>v, err := f()</code> followed by <code>if err != nil { return ..., fmt.Errorf(\"context: %w\", err) }</code> is the everyday pattern; <code>panic</code> is for truly broken states."],
 ["A Go type has a <code>Read(p []byte) (int, error)</code> method but never mentions <code>io.Reader</code>. Is it an <code>io.Reader</code>?",["No: the type has to name the interface it implements","Yes: a type only needs to have the interface's methods"],1,"This is structural typing. It lets you define small interfaces where they're used, without changing the types that satisfy them."],
 {k:"out",code:R`def worker(name, n):
    for i in range(n):
        yield f"{name}{i}"

tasks = [worker("a", 2), worker("b", 3)]
out = []
while tasks:
    t = tasks.pop(0)
    try:
        out.append(next(t))
        tasks.append(t)
    except StopIteration:
        pass
print(" ".join(out))`,a:"a0 b0 a1 b1 b2",why:"Each generator is a pretend goroutine and the loop is a round-robin scheduler: run one step, put it at the back of the queue. When <code>a</code> runs out, only <code>b</code> is left to finish."},
 {k:"out",code:R`from collections import deque
buf, cap, log = deque(), 2, []
for x in [1, 2, 3]:
    if len(buf) < cap:
        buf.append(x)
        log.append("sent")
    else:
        log.append("blocked")
log.append(buf.popleft())
print(log)`,a:"['sent', 'sent', 'blocked', 1]",why:"A buffered channel with capacity 2 accepts two sends; the third would block until a receiver takes something. Receiving gives values in the order they were sent, so the first value out is 1."},
 {k:"pick",q:"Written in Go's style, where is the bug?",code:R`def parse_port(s):
    if not s.isdigit():
        return None, "not a number: " + s
    return int(s), None

def load(cfg):
    port, err = parse_port(cfg["port"])
    return port + 1000, None`,o:["Line 3: it should <code>raise</code> an exception, not return a string","Lines 7 and 8: <code>port</code> is used, but <code>err</code> is not checked","Line 4: the error should come first: <code>return None, int(s)</code>","Nowhere: each <code>err</code> is returned as a value, as in Go"],a:1,why:"Errors as values only work if every caller checks them: <code>if err is not None: return None, \"load: \" + err</code> before using <code>port</code>. Without that check, a bad port gives <code>None + 1000</code>, which raises a TypeError. In Go the error comes last, after the result."},
 {k:"val",q:"Fan-out: job i goes to worker <code>i % workers</code>. What is <code>answer</code>?",code:R`jobs = [1, 2, 3, 4, 5]
workers = 2
queues = [[] for _ in range(workers)]
for i, j in enumerate(jobs):
    queues[i % workers].append(j)
answer = [sum(q) for q in queues]`,a:["[9, 6]"],ev:"answer",why:"Worker 0 gets jobs at indexes 0, 2, 4 (values 1, 3, 5 → 9) and worker 1 gets indexes 1, 3 (values 2, 4 → 6)."}],
sum:`<p>Go is a small, statically typed, compiled language with a garbage collector, designed at Google for large teams building servers. It compiles fast to a single static binary, formats all code one way (<code>gofmt</code>), returns <b>errors as values</b>, and satisfies <b>interfaces implicitly</b>. Docker, Kubernetes, Terraform and Prometheus are written in it.</p><p>Its signature feature is concurrency. <b>Goroutines</b> are cheap, runtime-scheduled threads, so plain blocking code scales to many thousands of concurrent tasks. <b>Channels</b> move values between goroutines, and <code>select</code> waits on several at once. Typical patterns are worker pools, pipelines and fan-out/fan-in; typical bugs are leaked goroutines and ignored errors.</p>`,
gl:[["goroutine","A lightweight thread managed by the Go runtime, started with <code>go f()</code>."],["channel","A typed pipe for sending values between goroutines."],["buffered channel","A channel with capacity: sends only block when the buffer is full."],["select","Waits on several channel operations and runs whichever is ready first."],["WaitGroup","A counter used to wait until a group of goroutines has finished."],["fan-out / fan-in","Spread work over several workers, then merge their results."],["error value","Go's way of reporting failure: an extra return value the caller must check."]],
q:[{q:"What does select do in Go?",a:`<p><code>select</code> waits on several channel sends or receives and runs the first case that's ready (choosing randomly if several are). With a <code>default</code> case it doesn't block at all. Common uses: a timeout (<code>case &lt;-time.After(d)</code>), cancellation (<code>case &lt;-ctx.Done()</code>), and merging several input channels.</p>`,
 f:[["What happens to a goroutine if nobody ever sends on its channel?","It waits for ever, and everything it holds stays in memory: a goroutine leak. After some days, a server can have thousands of them. So give each one a way out: a second case with <code>&lt;-ctx.Done()</code>. That channel is closed as soon as the request is over or cancelled, and then the goroutine can return."]]},
 {q:"When would you choose Go over Python for a service?",a:`<p>When you need high concurrency with simple blocking code, low and predictable latency, low memory per request, or easy deployment as a single binary: API gateways, proxies, infrastructure tools, high-traffic microservices. Python is usually better for data and ML work, scripting and fast prototyping thanks to its libraries. Many teams use both: Python for data and models, Go for the services in front of them.</p>`}],
exr:"xb8",
vbest:{y:"f6kdp27TYZs",t:"Google I/O 2012 - Go Concurrency Patterns",c:"Google for Developers",m:"51:27"},
vmore:[["Go Concurrency Patterns: the slides","https://go.dev/talks/2012/concurrency.slide","the talk's slides with runnable examples"],["Concurrency is not parallelism (Rob Pike)","https://go.dev/blog/waza-talk","the follow-up talk"],["Share Memory By Communicating","https://go.dev/blog/codelab-share","the idea behind channels, on the Go blog"]]});

MORE({id:"lang.rust",
hook:{s:`<p>A C++ server crashes about once a week. The core dump shows a thread reading an object that another thread had already freed. A Rust rewrite of the same component refuses to compile until the code is restructured, and after that the weekly crash never comes back.</p>`,
 q:`How can a compiler know, before the program runs, that memory will be used after it's freed or shared unsafely between threads?`,
 a:`Rust gives every value one owner, lets you borrow it as many readers or one writer, and checks those rules at compile time. You'll learn ownership, moves, borrowing, Option and Result, and what these rules can and can't prevent.`},
obj:["State the ownership rules (one owner, moves, drop at the end of scope) and the borrowing rule (many <code>&amp;T</code> or one <code>&amp;mut T</code>)","Model Rust's checks and types in Python: a move checker, a borrow checker, Result values","Explain what Rust prevents (use-after-free, double free, data races, null dereferences) and what it doesn't (deadlocks, logic bugs, leaks)"],
pit:["Using a variable after moving it (<code>let b = a;</code> then using <code>a</code>) when its type isn't Copy, such as String or Vec.","Trying to keep a <code>&amp;mut</code> borrow while also reading through a <code>&amp;</code> borrow of the same value.","Calling <code>.unwrap()</code> everywhere, which turns handled errors back into crashes.","Thinking Rust prevents every concurrency bug: deadlocks and race conditions in the program's logic are still possible."],
mcq:[["After <code>let s2 = s1;</code>, where <code>s1</code> is a String, you use <code>s1</code>. What happens?",["It works: <code>s1</code> and <code>s2</code> share the same string","A compile error: ownership moved to <code>s2</code>","A panic at run time: <code>s1</code> is empty now"],1,"Assignment moves ownership for non-Copy types, so the string has one owner and is freed exactly once. Use <code>s1.clone()</code> for a real copy, or borrow with <code>&amp;s1</code>."],
 ["Which set of borrows of one value can exist at the same time?",["Two <code>&amp;mut</code> and no <code>&amp;</code>","One <code>&amp;mut</code> and any number of <code>&amp;</code>","No <code>&amp;mut</code> and any number of <code>&amp;</code>","Two <code>&amp;mut</code> and any number of <code>&amp;</code>"],2,"Many readers or exactly one writer. That single rule rules out data races and iterator invalidation."],
 ["What does Rust use instead of null?",["An empty reference, which you test with <code>is_null()</code>","An <code>Option&lt;T&gt;</code>, which is <code>Some(value)</code> or <code>None</code>","A <code>Result&lt;T, E&gt;</code>, which is <code>Ok(value)</code> or <code>Err(error)</code>"],1,"A value that might be missing has a different type, so the compiler makes you check it: <code>match</code>, <code>if let</code> or <code>?</code>. <code>Result</code> is for operations that can fail, and a reference always points to a valid value."],
 ["Which bug can safe Rust still have?",["Use-after-free","A data race","A deadlock","A double free"],2,"Two threads can still lock two mutexes in opposite orders. Rust guarantees memory safety, not the absence of every logic error."],
 {k:"out",code:R`def borrow_ok(active, new):
    if new == "&mut":
        return not active
    return "&mut" not in active

print(borrow_ok([], "&mut"), borrow_ok(["&", "&"], "&"), borrow_ok(["&"], "&mut"))`,a:"True True False",why:"A mutable borrow needs no other borrow alive; a shared borrow only needs no mutable one. Two readers plus a third reader is fine; a writer while a reader exists is rejected."},
 {k:"out",code:R`def parse(s):
    return ("ok", int(s)) if s.isdigit() else ("err", "bad: " + s)

def total(items):
    t = 0
    for s in items:
        tag, v = parse(s)
        if tag == "err":
            return tag, v
        t += v
    return "ok", t

print(total(["4", "5"]), total(["4", "x", "y"]))`,a:"('ok', 9) ('err', 'bad: x')",why:"This is what Rust's <code>?</code> operator does: on the first error, return it immediately; otherwise keep the value and continue. <code>\"y\"</code> is never looked at."},
 {k:"val",q:"At which index is the first invalid operation?",code:R`owners, error = set(), -1
ops = [("let", "a"), ("move", "a", "b"), ("use", "b"), ("use", "a")]
for i, op in enumerate(ops):
    if op[0] == "let":
        owners.add(op[1])
    elif op[1] not in owners:
        error = i
        break
    elif op[0] == "move":
        owners.discard(op[1])
        owners.add(op[2])
answer = error`,a:"3",ev:"answer",why:"The value moves from <code>a</code> to <code>b</code> at index 1, so using <code>b</code> is fine but using <code>a</code> at index 3 is a use after move, exactly what Rust's compiler rejects."},
 {k:"pick",q:"Which line does the Rust compiler reject?",code:R`let mut v = vec![1, 2, 3];
let first = &v[0];
v.push(4);
println!("{}", first);`,o:["line 1","line 2","line 3","line 4"],a:2,why:"<code>first</code> is a shared borrow still used on line 4, so <code>v.push</code> (which needs <code>&amp;mut v</code>) isn't allowed. It matters: push may reallocate the vector, leaving <code>first</code> pointing at freed memory."}],
sum:`<p>Rust gives C-like speed with memory safety checked at compile time. Every value has one <b>owner</b>; assigning a non-Copy value <b>moves</b> it, and the value is <b>dropped</b> when its owner goes out of scope, so it's freed exactly once with no garbage collector. Code can <b>borrow</b> a value: any number of shared references or one mutable reference, never both, and never outliving the value (lifetimes).</p><p>Those rules rule out use-after-free, double frees, dangling pointers and data races. Missing values are <code>Option</code> and failures are <code>Result</code>, so the type system makes you handle both. What remains possible: deadlocks, leaks, logic errors and anything inside <code>unsafe</code> blocks.</p>`,
gl:[["ownership","Each value has exactly one variable responsible for freeing it."],["move","Transferring ownership; the old variable can no longer be used."],["borrow","A reference to a value without taking ownership: <code>&amp;T</code> (shared) or <code>&amp;mut T</code> (exclusive)."],["borrow checker","The part of the compiler that enforces the ownership and borrowing rules."],["lifetime","How long a reference is valid; it can't outlive the value it refers to."],["Option","A type that is either <code>Some(value)</code> or <code>None</code>, replacing null."],["Result","A type that is either <code>Ok(value)</code> or <code>Err(error)</code>, replacing exceptions."]],
q:[{q:"What is the difference between Box, Rc and Arc in Rust?",a:`<p><code>Box&lt;T&gt;</code> puts a value on the heap with a single owner (for recursive types or large values). <code>Rc&lt;T&gt;</code> adds reference counting so several owners can share a value on one thread. <code>Arc&lt;T&gt;</code> is the atomic, thread-safe version for sharing across threads, usually combined with <code>Mutex</code> or <code>RwLock</code> for mutation. Rc and Arc cycles can leak; <code>Weak</code> breaks them.</p>`},
 {q:"Why are many recent Python tools (uv, Ruff, Polars, Pydantic's core) written in Rust?",a:`<p>Rust gives native speed and easy parallelism without memory-safety bugs, and PyO3 and maturin make it straightforward to expose Rust code as a Python module. Tools that parse lots of code or crunch data get 10–100× speed-ups over pure Python, while staying safer to maintain than equivalent C extensions.</p>`}],
exr:"xb9",
vbest:{y:"VFIOSWy93H0",t:"Understanding Ownership in Rust",c:"Let's Get Rusty",m:"25:30"},
vmore:[["The Rust Book: Understanding Ownership","https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html","the chapter the video follows"],["The Rust Book: References and Borrowing","https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html","the borrowing rules with examples"]]});

MORE({id:"lang.wasm",
hook:{s:`<p>Your web app has to shrink photos before upload. The JavaScript version takes four seconds per photo on a phone. Another team compiles a mature C image library for the browser instead, and it does the same job in under a second, inside the same tab, with nothing to install. The Python in this course's exercises runs the same way.</p>`,
 q:`How can C or Python code run inside a web page, safely and fast?`,
 a:`WebAssembly is a compact, portable bytecode for a sandboxed stack machine. You'll learn how it runs, why it's fast and safe, how it works with JavaScript, and where it's used outside the browser.`},
obj:["Explain what WebAssembly is (a portable binary format for a sandboxed stack machine) and why it's fast and safe","Model Wasm in Python: stack instructions, wrapping 32-bit integers, bounds-checked linear memory, LEB128 encoding","Say when Wasm fits (compute-heavy code, porting C/C++/Rust, plugins, edge computing) and when JavaScript is better (DOM-heavy UI)"],
pit:["Thinking Wasm replaces JavaScript: it can't touch the DOM directly and works alongside JS.","Expecting a speed-up for DOM-heavy code: each crossing between JavaScript and Wasm has a cost.","Forgetting that i32 arithmetic wraps around at 2³², unlike Python's unlimited ints.","Assuming Wasm code can read any memory: it only sees its own linear memory and the functions the host imports into it."],
mcq:[["What kind of machine does WebAssembly define?",["A register machine: instructions name the registers they use","A stack machine: instructions take their operands from a stack","A tree-walking machine: it evaluates the nodes of a syntax tree"],1,"<code>i32.add</code> pops two values and pushes their sum. Engines then compile this compact bytecode to real machine code."],
 ["Why is it safe to run untrusted Wasm in a browser tab?",["The browser only runs modules that a trusted developer has signed","It can only use its own memory and the functions it's given","The browser asks you for permission before a module may run"],1,"Wasm runs in a sandbox: every memory access is bounds-checked against the module's own linear memory, and there are no system calls, only the functions the page imports into it. The browser also checks that a module is well formed, but not who made it or what it's for."],
 ["How does Wasm code change the page's DOM?",["By using the DOM instructions that are built into Wasm","By calling JavaScript functions imported into the module","By writing HTML into its linear memory, which the browser shows"],1,"Toolchains such as Emscripten and wasm-bindgen generate the JavaScript glue that does the DOM work on the module's behalf."],
 ["Which job is a good fit for Wasm?",["A shopping page with many small updates to the DOM","A photo filter that has to change millions of pixels","A form that checks each field while the user types"],1,"Wasm fits heavy computation and reusing existing C, C++ or Rust libraries. Simple UI work is easier and just as fast in JavaScript, and each crossing between the two has a cost."],
 {k:"out",code:R`def i32(x):
    return (x + 2**31) % 2**32 - 2**31

print(i32(2**31 - 1 + 1), i32(-1), i32(3 * 2**30))`,a:"-2147483648 -1 -1073741824",why:"i32 values wrap modulo 2³² into the range −2³¹ … 2³¹ − 1. One past the maximum wraps to the minimum; −1 stays −1; 3 × 2³⁰ is past the maximum and wraps to −2³⁰."},
 {k:"out",code:R`code = [("i32.const", 6), ("i32.const", 7), ("i32.mul",), ("i32.const", 2), ("i32.sub",)]
stack = []
for ins in code:
    if ins[0] == "i32.const":
        stack.append(ins[1])
    else:
        b, a = stack.pop(), stack.pop()
        stack.append(a * b if ins[0] == "i32.mul" else a - b)
print(stack)`,a:"[40]",why:"Push 6 and 7, multiply to 42, push 2, subtract: 42 − 2 = 40. The second value popped (<code>a</code>) is the left operand, so the order matters for subtraction."},
 {k:"val",q:"What is <code>answer</code>?",code:R`def leb(n):
    out = []
    while True:
        b, n = n & 0x7F, n >> 7
        out.append(b | 0x80 if n else b)
        if not n:
            return bytes(out)

answer = list(leb(300))`,a:["[172, 2]"],ev:"answer",why:"300 in binary is 10 0101100. The low 7 bits (44) go first with the high bit set because more follows: 44 + 128 = 172. The remaining value 2 goes last without the high bit."},
 {k:"pick",q:"Which call traps (raises the error)?",code:R`mem = bytearray(65536)        # one 64 KiB page

def load_i32(addr):
    if addr < 0 or addr + 4 > len(mem):
        raise RuntimeError("out of bounds memory access")
    return int.from_bytes(mem[addr:addr + 4], "little", signed=True)`,o:["load_i32(0)","load_i32(65532)","load_i32(65533)","load_i32(100)"],a:2,why:"A 4-byte load at 65533 would need bytes 65533–65536, and the last valid index is 65535. 65532 is exactly the last full word. This check is the sandbox: the module can't read outside its own memory."}],
sum:`<p><b>WebAssembly</b> is a compact binary instruction format for a <b>stack machine</b>. C, C++, Rust, Go and others compile to it; browsers and server runtimes compile the bytecode to native code, so it runs at near-native speed. It's <b>sandboxed</b>: a module has its own bounds-checked <b>linear memory</b> and can only call functions the host <b>imports</b> into it.</p><p>It complements JavaScript rather than replacing it: heavy computation and ported libraries (Figma, Photoshop on the web, Pyodide running CPython for this course) go in Wasm, while JavaScript handles the DOM. With <b>WASI</b> it also runs outside the browser, for plugins, edge functions and serverless code that often starts in well under a millisecond.</p>`,
gl:[["WebAssembly (Wasm)","A portable binary instruction format for a sandboxed stack machine."],["stack machine","A machine whose instructions take operands from and push results onto a stack."],["linear memory","The single, bounds-checked byte array a Wasm module can read and write."],["import / export","Functions a module receives from its host, and functions it offers back."],["sandbox","An environment where code can only reach what it's explicitly given."],["WASI","The WebAssembly System Interface: portable access to files, clocks and more outside the browser."],["LEB128","A variable-length integer encoding: 7 bits per byte, high bit meaning \"more follows\"."]],
q:[{q:"What is WASI, and why does it matter?",a:`<p>WASI (the WebAssembly System Interface) is a standard set of imports for things like files, clocks, random numbers and sockets, so a Wasm module can run outside the browser on runtimes such as Wasmtime or WasmEdge. Access is capability-based: the host grants specific directories or sockets. That makes Wasm a portable, strongly sandboxed format for plugins, edge computing and serverless functions.</p>`},
 {q:"How does Pyodide run Python in the browser?",a:`<p>Pyodide compiles CPython itself (the C interpreter) and many C-based packages such as NumPy to WebAssembly with Emscripten. The browser loads the <code>.wasm</code> module, and your Python code is interpreted by that WebAssembly build of CPython, with a bridge to call JavaScript. Limits come from the sandbox: no real threads by default, no raw sockets, and a slower first load.</p>`}],
exr:"xb10",
vbest:{y:"HktWin_LPf4",t:"Lin Clark: A Cartoon Intro to WebAssembly | JSConf EU",c:"JSConf",m:"29:41"},
vmore:[["A cartoon intro to WebAssembly (article series)","https://hacks.mozilla.org/2017/02/a-cartoon-intro-to-webassembly/","the talk as illustrated articles, by the same author"],["Creating and working with WebAssembly modules","https://hacks.mozilla.org/2017/02/creating-and-working-with-webassembly-modules/","how a module is loaded and called from JavaScript"]]});

MORE({id:"lang.jvm",
hook:{s:`<p>You put <code>new Point(1, 2)</code> into a Java <code>HashSet</code>, then ask <code>set.contains(new Point(1, 2))</code> and get <code>false</code>, even though you overrode <code>equals</code>. Separately, your Java service is slow for the first minute after every deploy, then fast.</p>`,
 q:`Why does the set miss an equal object, and why does Java code get faster after it has been running a while?`,
 a:`the JVM runs bytecode, starting in an interpreter and JIT-compiling the hot methods, and hash collections depend on the equals/hashCode contract. You'll learn how Java code is compiled and run, how its memory and GC work, and the language facts interviewers expect.`},
obj:["Trace Java from source to bytecode to interpreter and JIT, and explain warm-up","Explain the equals/hashCode contract and how a HashMap finds a key (hash, spread, bucket index)","Summarise JVM memory (heap, stacks, metaspace), GC choices, checked vs unchecked exceptions and virtual threads"],
pit:["Overriding <code>equals</code> without <code>hashCode</code>, so equal objects land in different buckets.","Benchmarking Java without warm-up, which measures the interpreter instead of the JIT-compiled code.","Thinking generics exist at run time: they're erased, so <code>List&lt;String&gt;</code> and <code>List&lt;Integer&gt;</code> are the same class.","Assuming Java <code>int</code> overflow raises an error: it wraps around silently."],
mcq:[["What does <code>javac</code> produce?",["Machine code in .exe files that one kind of CPU can run","Bytecode in .class files that a JVM can run","Packed source in .jar files that the JVM compiles"],1,"Write once, run anywhere: the same .class files run on every platform with a JVM of that Java version or newer. It interprets them and JIT-compiles the hot parts for the actual CPU. A .jar file is a zip archive of such .class files."],
 ["Why is a Java service slow just after it starts?",["Its code is interpreted until the JIT has compiled the hot methods","The JIT compiles all of the code before the first request is answered","The garbage collector first has to go through the whole heap once"],0,"Classes are loaded on first use, and their code starts in the interpreter. Then C1 compiles hot methods quickly, and C2 optimises the hottest ones using profiles. Warm-up requests or CDS/AOT features shorten this."],
 ["Two objects are equal according to <code>equals</code>. What must be true?",["Their hashCodes are equal","Their hashCodes are different","Nothing"],0,"A HashMap first uses the hash to pick a bucket, then calls equals inside it. Equal objects with different hashes end up in different buckets and are never compared. (Unequal objects may share a hash; that's just a collision.)"],
 ["What do Java 21's virtual threads change?",["Blocking code has to be rewritten with callbacks or <code>await</code>","Plain blocking code scales to a very large number of threads","CPU-heavy code runs faster, as more threads share the cores"],1,"A virtual thread that blocks on I/O is unmounted from its carrier OS thread, so blocking code gets the scalability of async code without changing style. CPU-heavy work gains nothing: the number of cores stays the same."],
 {k:"out",code:R`def java_hash(s):
    h = 0
    for c in s:
        h = (31 * h + ord(c)) & 0xFFFFFFFF
    return h - 2**32 if h >= 2**31 else h

print(java_hash("a"), java_hash("ab"), java_hash("Aa") == java_hash("BB"))`,a:"97 3105 True",why:"\"a\" is 97; \"ab\" is 97 × 31 + 98 = 3105. \"Aa\" and \"BB\" both give 2112 (65 × 31 + 97 = 66 × 31 + 66): different strings, same hash, a collision the map handles with equals."},
 {k:"out",code:R`class P:
    def __init__(self, x): self.x = x
    def __eq__(self, o): return self.x == o.x

class Q(P):
    def __hash__(self): return hash(self.x)

print(P.__hash__ is None, len({Q(1), Q(1)}))`,a:"True 1",why:"Python enforces the same contract as Java: defining <code>__eq__</code> without <code>__hash__</code> makes the class unhashable. Q hashes by the same field it compares, so the two equal objects collapse into one set entry."},
 {k:"val",q:"Java's <code>int</code> wraps on overflow. What is <code>answer</code>, the value Java gives for <code>Integer.MAX_VALUE + 1</code>?",code:R`x = 2**31 - 1          # Integer.MAX_VALUE
answer = (x + 1 + 2**31) % 2**32 - 2**31`,a:"-2147483648",ev:"answer",why:"32-bit two's complement wraps from the largest value to the smallest, silently. <code>Math.addExact</code> throws instead if you need to detect overflow."},
 {k:"pick",q:"Java's HashMap mixes the high bits of the hash into the low ones, then masks. With 16 buckets, which bucket does the hash <code>0x10003</code> go to?",code:R`def bucket(h, n):
    h ^= (h >> 16)
    return h & (n - 1)`,o:["0","1","2","3"],a:2,why:"0x10003 >> 16 is 1, and 0x10003 ^ 1 = 0x10002. Masking with 15 keeps the low 4 bits: 2. Without the spread step, hashes differing only in high bits would all share a bucket."}],
sum:`<p><code>javac</code> compiles Java to <b>bytecode</b>; the <b>JVM</b> loads classes on demand, verifies them, interprets the bytecode and <b>JIT-compiles</b> hot methods (C1, then C2), which is why services warm up. Memory is a garbage-collected <b>heap</b> (usually G1, ZGC for low pauses), a stack per thread, and metaspace for class data.</p><p>Language facts interviewers expect: override <code>equals</code> and <code>hashCode</code> together; generics are erased at run time; checked exceptions must be declared or caught, unchecked ones (RuntimeException) needn't be; <code>int</code> overflow wraps; and <b>virtual threads</b> (Java 21) make blocking code scale. Kotlin, Scala and Clojure run on the same JVM.</p>`,
gl:[["JVM","The Java Virtual Machine: loads, verifies, interprets and JIT-compiles bytecode."],["bytecode (.class)","The JVM's portable instruction format, produced by javac."],["tiered compilation","Starting in the interpreter, then compiling hot code quickly (C1) and later optimising it (C2)."],["hashCode contract","Objects equal by <code>equals</code> must return the same <code>hashCode</code>."],["type erasure","Generic type parameters are checked at compile time and removed at run time."],["checked exception","An exception the compiler forces you to catch or declare."],["virtual thread","A lightweight JVM-managed thread that parks cheaply while blocked."]],
q:[{q:"What's the difference between the JDK, the JRE and the JVM?",a:`<p>The JVM is the virtual machine that runs bytecode. The JRE (runtime environment) is the JVM plus the standard class libraries needed to run programs. The JDK (development kit) is the JRE plus development tools: the <code>javac</code> compiler, <code>jar</code>, debuggers and profilers. Since Java 11 you normally just install a JDK.</p>`}],
exr:"xb11",
vbest:{y:"bF28LFPjFsI",t:"How the JVM Actually Works",c:"ByteByteGo",m:"6:43"},
vmore:[["How the Garbage Collector Works in Java, Python, and Go (video)","https://www.youtube.com/watch?v=3Kqal7QaCCM","the JVM's memory side, by the same channel"],["ByteByteGo newsletter","https://blog.bytebytego.com/","illustrated articles on languages and systems"]]});
}
