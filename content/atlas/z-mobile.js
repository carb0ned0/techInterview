// Mobile development, in the lesson layout: the opening problem (hook), objectives, level names, common mistakes,
// Test yourself (multiple choice, output and code questions), the Learn exercise, summary, glossary, extra
// interview questions, and the best video found for each lesson with more from the same teacher.
var TEACH = Object.assign(typeof TEACH !== "undefined" ? TEACH : {}, {
  "Sean Allen": { w: "an iOS developer and educator whose Swift and SwiftUI tutorials, interview-prep videos and weekly news show are a staple for people learning Apple platforms.",
    l: [["Sean Allen on YouTube", "https://www.youtube.com/@seanallen", "Swift and SwiftUI tutorials, iOS interview prep"], ["seanallen.co", "https://seanallen.co/", "his courses and newsletter"]] },
  "Philipp Lackner": { w: "an Android developer and Google Developer Expert for Android whose free tutorials on Kotlin, Jetpack Compose and app architecture are among the most watched in the Android community.",
    l: [["Philipp Lackner on YouTube", "https://www.youtube.com/@PhilippLackner", "Kotlin, Jetpack Compose, architecture and mobile system design"], ["pl-coding.com", "https://pl-coding.com/", "his in-depth Android courses"]] }
});
{
MORE({id:"mobile.intro",
hook:{s:`<p>A start-up has six months and three engineers to launch on iPhone and Android. One camp wants two native apps "for quality", another wants one Flutter codebase "for speed", a third says "just ship a website". A year later, whatever they chose, they discover the real surprises: the app store took four days to approve a crash fix, and 15% of users are still on a version from last spring that calls an API they wanted to delete.</p>`,
 q:`How do you choose between native, cross-platform and web, and what makes mobile different from web development?`,
 a:`the choice depends on team skills, performance and platform-API needs, and time to market; whichever you pick, mobile adds unreliable networks, battery limits, OS-controlled lifecycles, store review, and old app versions that live for years. You'll learn the options, their trade-offs and the constraints they share.`},
obj:["Compare native (Swift/SwiftUI, Kotlin/Compose), cross-platform (React Native, Flutter, Kotlin Multiplatform) and PWAs","Explain mobile-specific constraints: networks, battery, background limits, screen sizes, permissions","Plan for store releases and old app versions with feature flags, forced upgrades and versioned APIs"],
pit:["Choosing a stack by hype instead of team skills and the platform features the app actually needs.","Assuming you can hotfix like on the web: store review and slow user updates mean bugs live for weeks; use feature flags and server-driven config.","Breaking an API that old app versions still call: mobile clients can't be updated on your schedule.","Designing only for fast Wi-Fi and big phones: test on slow networks, small screens and low-end devices."],
mcq:[["What is the key technical difference between Flutter and React Native?",["Flutter uses native components, React Native draws its own widgets","Flutter draws its own widgets, React Native uses native components","Flutter is compiled to Kotlin, React Native runs in a web view"],1,"Flutter paints its own widgets: they look the same everywhere, but they aren't the platform's own controls. React Native's components become real UIKit and Android views. Neither of them runs inside a web view."],
 ["Why do mobile backends keep supporting old API versions for a long time?",["The app stores demand that all published versions keep working","Many users don't update, so old apps keep calling the old API","The stores take months to approve an app that uses a new API"],1,"Unlike a website, you can't push new client code to everyone. Version the API, add fields compatibly, and use minimum-version checks for forced upgrades when needed."],
 ["Which is the best reason to choose fully native apps?",["The app must look and behave the same on iOS and Android","The app needs new platform features and top performance","The app must be built quickly by one small team"],1,"Native gives first-day access to new APIs (widgets, watch apps, AR) and the best performance, at the cost of two codebases. Cross-platform wins when a small team wants to share code, or when the app should look the same everywhere."],
 {k:"out",q:"What does this print? (Material window size classes.)",code:R`def size_class(width_dp):
    if width_dp < 600:
        return "compact"
    return "medium" if width_dp < 840 else "expanded"

for px, density in [(1080, 2.625), (1600, 2.0), (2560, 2.0)]:
    print(size_class(px / density), end=" ")`,a:"compact medium expanded",why:"Layouts use density-independent pixels (dp = px ÷ density). A 1080-px phone at 2.625 is about 411 dp (compact); 800 dp is a small tablet or foldable (medium); 1280 dp is expanded."},
 {k:"out",q:"What does this print? (How many users are stuck on old app versions?)",code:R`users = {"5.2": 61, "5.1": 20, "5.0": 9, "4.9": 6, "4.8": 4}   # % by version

def share_at_least(v):
    key = lambda s: tuple(map(int, s.split(".")))
    return sum(p for ver, p in users.items() if key(ver) >= key(v))

print(share_at_least("5.1"), 100 - share_at_least("5.0"))`,a:"81 10",why:"81% are on 5.1 or newer; 10% are still on 4.x. Dropping support for an old API now would break one user in ten, which is why mobile teams version APIs and use soft then hard upgrade prompts."},
 {k:"val",q:"An app polls every 30 s for its 60 foreground minutes a day, and every 15 min in the background otherwise. How many requests per day?",code:R`fg_minutes, fg_interval_s, bg_interval_min = 60, 30, 15
fg = fg_minutes * 60 // fg_interval_s
bg = (1440 - fg_minutes) // bg_interval_min
total = fg + bg`,a:"212",ev:"total",why:"120 foreground + 92 background requests. Each wakes the radio for several seconds, so frequent background polling drains batteries; push notifications replace most of it."},
 {k:"pick",q:"A server checks whether a client must upgrade. Which line has the bug?",code:R`MIN_VERSION = "5.10.0"

def must_upgrade(client_version):
    return client_version < MIN_VERSION

print(must_upgrade("5.9.3"))`,o:["line 1","line 3","line 4","line 6"],a:2,why:"Comparing version strings is lexicographic: \"5.9.3\" &gt; \"5.10.0\" because '9' &gt; '1', so an old client isn't asked to upgrade. Compare tuples of integers instead."}],
sum:`<p>Mobile apps can be <b>native</b> (Swift/SwiftUI on iOS, Kotlin/Jetpack Compose on Android: best performance and newest APIs, two codebases), <b>cross-platform</b> (React Native maps JavaScript components to native views; Flutter draws its own UI with Dart; Kotlin Multiplatform shares logic under native UIs) or <b>web/PWA</b> (no store, limited device APIs). Choose on team skills, required platform features, performance and time to market.</p><p>Whatever the stack, mobile brings its own constraints: flaky networks (design <b>offline-first</b>), battery and data budgets, an OS that suspends and kills apps, many screen sizes (lay out in <b>dp</b> with size classes), permissions and privacy rules, and <b>store releases</b> you can't hotfix. Old versions live for years, so version your APIs, use <b>feature flags</b> and remote config, and keep a forced-upgrade path.</p>`,
gl:[["native app","An app written with the platform's own language and UI toolkit."],["cross-platform","One codebase that produces apps for several platforms."],["PWA","Progressive web app: an installable, offline-capable website."],["dp","Density-independent pixel: a unit that looks the same size on any screen density."],["size class","A coarse window-width category (compact, medium, expanded) for choosing layouts."],["feature flag","A remotely controlled switch that turns code paths on or off without a release."],["forced upgrade","Blocking old app versions until the user updates."],["store review","The app store's approval step before a release reaches users."]],
q:[{q:"Your mobile release has a crash that affects 5% of users. What can you do in the next hour, and what should you have set up beforehand?",a:`<p>In the next hour: turn off the faulty feature with a <b>feature flag</b> or remote config; halt the <b>staged rollout</b> (both stores support pausing a phased release); if the crash comes from bad server data, fix the server. Then submit a fix and request expedited review. Beforehand: crash reporting with alerts, staged rollouts, kill switches around risky features, server-driven configuration, and a minimum-version mechanism in case a version must be retired.</p>`},
 {q:"Your app had 40 MB at the start. Two years later it has 190. Is that a problem, and what do you do?",a:R`<p>Yes. On a slow or expensive connection, many people don't start such a download. And when a phone is full, the big apps are often the first to go.</p>
<p>First I measure what's inside. Often it isn't our own code:</p>
<ul>
<li><b>Pictures, videos, fonts:</b> a smaller format helps, and what few people need is loaded later.</li>
<li><b>Libraries:</b> if one is there for a single small job, I write that part myself.</li>
<li><b>Parts for other phones:</b> the store can leave out code for other processors and pictures for other screens. On Android, I upload an App Bundle for that.</li>
</ul>
<p>Nobody has decided on 190 MB: 1.5 MB a week are enough to get there. So the build shows how much each change adds, and stops when it's too much.</p>
<p>The price: what's loaded later is missing on a plane. So what everybody needs stays in the app.</p>`,f:[["Your change has three lines, and the app is 20 MB bigger. How can that be?","One of the lines has probably brought in a library. That has pictures and fonts of its own, and it needs other libraries, which come along too. If there's machine code in it, the package gets a copy for each kind of processor. So I look at everything that has come in, and ask whether the phone's own system can do the job."],["The store says 190 MB, but after a month the app takes up 2 GB. Why?","The 190 MB are only the app as it comes from the store. After that, it collects things of its own: pictures in its cache, videos for the journey, its database. So the cache needs a limit, say 200 MB, and what hasn't been used for the longest time goes first."]]}],
exr:"xi27",
vbest:{y:"X8ipUgXH6jw",t:"React Native vs Flutter - I built the same chat app with both",c:"Fireship",m:"10:12"},
vmore:[["Kotlin Multiplatform (official docs)","https://kotlinlang.org/docs/multiplatform.html","sharing business logic while keeping native UIs"],["Use window size classes (Android developers)","https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes","adaptive layouts for phones, foldables and tablets"]]});

MORE({id:"mobile.ios",
hook:{s:`<p>An iOS app crashes for some users with "Unexpectedly found nil while unwrapping an Optional value". Another screen leaks memory: every time it's opened and closed, the memory graph grows. Both bugs come from the two ideas Swift is built around: optionals that force you to handle "no value", and automatic reference counting that frees objects only when nothing points to them.</p>`,
 q:`How do Swift and SwiftUI help you write safe, state-driven iPhone apps, and where do they still bite?`,
 a:`Swift's optionals make missing values explicit, value types avoid shared mutable state, and ARC manages memory (except for reference cycles); SwiftUI describes screens as functions of state that re-render when it changes. You'll learn optionals, structs vs classes, ARC and weak references, SwiftUI state, navigation, and async/await.`},
obj:["Use optionals safely (if let, guard let, ??) and explain why force-unwrapping is dangerous","Choose between structs (value types) and classes (reference types), and avoid ARC reference cycles","Describe SwiftUI's state-driven model (@State, @Binding, @Observable), NavigationStack and async/await on the main actor"],
pit:["Force-unwrapping with <code>!</code> where a value can be nil: a crash in production. Use if let, guard let or ??.","Strong reference cycles (a closure capturing self that the object also holds): neither is ever freed. Capture [weak self].","Updating UI state from a background task: UI work belongs on the main actor.","Putting all logic in views: move it into observable models you can test."],
mcq:[["What does <code>let name: String?</code> mean in Swift?",["<code>name</code> holds a String that may be empty","<code>name</code> holds either a String or <code>nil</code>","<code>name</code> holds a String that can change later"],1,"Optionals make 'no value' part of the type. The compiler forces you to handle <code>nil</code> with <code>if let</code>, <code>guard let</code>, <code>??</code> or optional chaining. An empty String is still a value, and <code>let</code> means that the constant can't change."],
 ["What's the main difference between a struct and a class in Swift?",["A struct can only hold data, a class can have methods too","A struct is copied on assignment, a class instance is shared","A struct can't be changed once it exists, a class instance can"],1,"Structs are value types: each copy is independent. Classes are reference types: two variables can point to the same object. Structs can have methods too, and a struct stored in a <code>var</code> can be changed. SwiftUI views are structs."],
 ["What problem does <code>[weak self]</code> in a closure solve?",["Two threads that change the same object at the same time","A reference cycle that keeps the object in memory","A UI update that runs on a background thread"],1,"ARC frees an object when its strong reference count hits zero. If self holds a closure that strongly captures self, the count never reaches zero: a leak. Threads are another topic: actors protect shared data, and <code>@MainActor</code> keeps UI work on the main thread."],
 {k:"out",q:"What does this print? (Swift-style value and reference semantics, modelled in Python.)",code:R`import copy

class Point:            # think 'class' (reference type)
    def __init__(self, x): self.x = x

a = Point(1); b = a; b.x = 5
s = {"x": 1}            # think 'struct' (value type): copied on assignment
t = copy.copy(s); t["x"] = 5
print(a.x, s["x"])`,a:"5 1",why:"Assigning a reference type shares the object, so changing b changes a. A value type is copied on assignment, so changing the copy leaves the original alone, like Swift structs."},
 {k:"out",q:"What does this print? (Reference counting, as ARC does it.)",code:R`counts = {"VC": 0, "Closure": 0}
def retain(o): counts[o] += 1
def release(o): counts[o] -= 1

retain("VC")                # the navigation stack holds the view controller
retain("Closure")           # VC stores a closure
retain("VC")                # ...which captures self strongly
release("VC")               # user leaves the screen
print(counts["VC"], counts["VC"] == 0)`,a:"1 False",why:"The closure still holds the view controller, and the view controller holds the closure, so neither count reaches zero and nothing is freed: a retain cycle. A weak capture doesn't increase the count."},
 {k:"val",q:"Swift's <code>name ?? \"Guest\"</code> is like Python's 'value if not None else default'. What does greeting hold?",code:R`def coalesce(value, default):
    return value if value is not None else default

profile = {"name": None, "city": ""}
greeting = "Hi " + coalesce(profile["name"], "Guest") + coalesce(profile["city"], "!")`,a:"Hi Guest",ev:"greeting",why:"?? only replaces nil (None). An empty string is a real value, so city contributes \"\", not \"!\". Mixing up 'missing' and 'empty' is a classic bug."},
 {k:"pick",q:"A SwiftUI-style counter (modelled in Python) never updates the screen. Which line is wrong?",code:R`class CounterModel:
    def __init__(self, on_change):
        self.count, self.on_change = 0, on_change
    def increment(self):
        count = self.count + 1
        self.on_change()`,o:["line 3","line 5","line 6"],a:1,why:"Line 5 assigns a local variable, so the state never changes and the re-render shows the old value. It must update the observed property: <code>self.count += 1</code>. SwiftUI re-renders only when observed state actually changes."}],
sum:`<p><b>Swift</b> is safe by design: <b>optionals</b> (<code>String?</code>) make missing values explicit and are unwrapped with <code>if let</code>, <code>guard let</code>, <code>??</code> or <code>?.</code>; <b>structs</b> and enums are value types (copied), classes are reference types (shared); errors use <code>throws</code>/<code>try</code>; concurrency uses <b>async/await</b> and actors, with UI on <code>@MainActor</code>. Memory is managed by <b>ARC</b>, which frees objects when nothing strongly references them, so reference cycles (often closures capturing self) need <code>weak</code> or <code>unowned</code>.</p><p><b>SwiftUI</b> describes views as functions of state: <code>@State</code> for local state, <code>@Binding</code> to share it with a child, <code>@Observable</code> models for app data; when state changes, the affected views re-render. Navigation uses <code>NavigationStack</code> with a path you can set for deep links. UIKit is still around for older code. Apps ship through TestFlight and App Store review.</p>`,
gl:[["optional","A type that holds a value or nil, e.g. String?."],["force unwrap","Using ! to assume an optional isn't nil; crashes if it is."],["value type","A type copied on assignment (struct, enum)."],["reference type","A type shared by reference (class)."],["ARC","Automatic reference counting: frees objects when no strong references remain."],["retain cycle","Objects strongly referencing each other so ARC never frees them."],["@State","SwiftUI property wrapper for view-local state that triggers re-renders."],["@MainActor","Marks code that must run on the main (UI) thread."]],
q:[{q:"How do you find and fix a memory leak in an iOS app?",a:`<p>Reproduce by opening and closing the screen repeatedly; use Xcode's Memory Graph Debugger (or Instruments' Leaks and Allocations) to see instances that should be gone and the references keeping them alive. The usual cause is a retain cycle: a closure, timer, delegate or Combine subscription stored by the object that captures it strongly. Fix with <code>[weak self]</code> captures, weak delegates, invalidating timers and cancelling subscriptions. Add a <code>deinit</code> log or a test that the object is deallocated.</p>`},
 {q:"How does async/await interact with the UI in Swift?",a:`<p>Long work (network, disk) runs in async functions that suspend instead of blocking; when they resume you may be on another thread. UI updates must happen on the main actor, so view models are often marked <code>@MainActor</code> and call async services; the compiler then checks that UI state is only touched on the main thread. Use <code>.task</code> in SwiftUI to start work tied to a view's lifetime (cancelled when it disappears), and actors to protect shared mutable state.</p>`}],
exr:"xi28",
vbest:{y:"HXoVSbwWUIk",t:"SwiftUI Basics Tutorial",c:"Sean Allen",m:"1:19:31"},
vmore:[["SwiftUI tutorials (Apple)","https://developer.apple.com/tutorials/swiftui","Apple's step-by-step official course"],["The Swift Programming Language","https://docs.swift.org/swift-book/","the official book: optionals, value types, ARC and concurrency"]]});

MORE({id:"mobile.android",
hook:{s:`<p>A user fills in a long form on an Android phone, rotates it to landscape, and everything they typed disappears. Rotation destroys and recreates the activity. On another screen, a network call keeps running after the user leaves and then crashes trying to update a screen that no longer exists. Modern Android architecture exists largely to solve these two problems.</p>`,
 q:`How do Kotlin, Jetpack Compose and ViewModels keep Android apps correct across rotations, process death and background work?`,
 a:`state lives in a ViewModel that survives configuration changes, the UI is a Compose function of that state, events flow up and state flows down (unidirectional data flow), and coroutines are scoped so work is cancelled when nobody needs it. You'll learn Kotlin null safety, Compose recomposition, ViewModels, coroutines and repositories.`},
obj:["Use Kotlin null safety, data classes and sealed classes to model UI state","Explain Compose recomposition, state hoisting and unidirectional data flow with a ViewModel","Use structured concurrency (viewModelScope, Dispatchers) and the repository pattern for data"],
pit:["Keeping screen state in the activity or composable only: it's lost on rotation. Hold it in a ViewModel (and SavedStateHandle for process death).","Launching coroutines in GlobalScope: they outlive the screen and leak. Use viewModelScope or lifecycleScope.","Doing network or disk work on the main thread: the UI freezes (and network on main throws). Use Dispatchers.IO.","Mutating state objects in place: Compose won't notice. Emit a new immutable state (copy())."],
mcq:[["Why do Android apps keep UI state in a ViewModel?",["It survives when the system kills the app's process","It survives when rotation recreates the activity","It redraws the screen whenever the state changes"],1,"Rotation destroys and recreates the activity; the ViewModel lives on. It doesn't survive process death: for that, also save small state with <code>SavedStateHandle</code>. Redrawing is the job of Compose."],
 ["What is 'unidirectional data flow'?",["Data flows from the server to the app, but not back","Events go up to the ViewModel, state comes down to the UI","The UI and the ViewModel share the state, and both change it"],1,"The state has one owner, the ViewModel: event → ViewModel → new state → UI. One source of truth and one direction make the state predictable and easy to test. If the UI could change it too, every bug would have two possible origins."],
 ["What does structured concurrency with <code>viewModelScope</code> give you?",["Coroutines that keep the ViewModel alive until they finish","Coroutines that stop when the ViewModel is cleared","Coroutines that run on a background thread by default"],1,"Child coroutines can't outlive their scope, so nothing keeps working for a screen that is gone, and an error in <code>launch</code> is reported instead of disappearing. They start on the main thread: use <code>Dispatchers.IO</code> for blocking work."],
 {k:"out",q:"What does this print? (Unidirectional data flow with immutable state.)",code:R`from dataclasses import dataclass, replace
@dataclass(frozen=True)
class UiState:
    count: int = 0; loading: bool = False

def reduce(s, event):
    if event == "inc": return replace(s, count=s.count + 1)
    return replace(s, loading=True) if event == "load" else s
s = UiState()
for e in ["inc", "inc", "load", "noop"]:
    s = reduce(s, e)
print(s.count, s.loading)`,a:"2 True",why:"Each event produces a new immutable state (like Kotlin's data class copy()). The UI just renders the latest state; unknown events leave it unchanged."},
 {k:"out",q:"What does this print? (Which composables recompose when state changes?)",code:R`reads = {"Header": {"title"}, "Counter": {"count"},
         "Total": {"count", "price"}, "Footer": set()}

def recompose(changed):
    return sorted(name for name, used in reads.items() if used & changed)

print(recompose({"count"}), recompose({"title", "price"}))`,a:"['Counter', 'Total'] ['Header', 'Total']",why:"Compose tracks which state each composable reads and only re-runs those that read changed state. A composable that reads nothing (Footer) is skipped. Reading state as low in the tree as possible minimises recomposition."},
 {k:"val",q:"Kotlin's <code>user?.address?.city ?: \"Unknown\"</code>, in Python. What is city?",code:R`def safe(obj, *keys, default):
    for k in keys:
        if obj is None:
            return default
        obj = obj.get(k)
    return default if obj is None else obj

user = {"name": "Sam", "address": None}
city = safe(user, "address", "city", default="Unknown")`,a:"Unknown",ev:"city",why:"The safe-call operator ?. stops at the first null and the Elvis operator ?: supplies a default. Kotlin builds this into the type system: a String? can't be used as a String without handling null."},
 {k:"pick",q:"This models a ViewModel loading data. Which line causes work to continue after the user leaves the screen?",code:R`class ProfileViewModel:
    def __init__(self, app_scope, vm_scope):
        self.app_scope, self.vm_scope = app_scope, vm_scope
    def load(self, user_id):
        self.app_scope.launch(lambda: fetch_profile(user_id))`,o:["line 3","line 4","line 5"],a:2,why:"Launching in an application-wide scope (like GlobalScope) means the work outlives the screen and may update a dead UI. Screen work belongs in viewModelScope, which is cancelled when the ViewModel is cleared."}],
sum:`<p><b>Kotlin</b> brings null safety (<code>String</code> vs <code>String?</code>, <code>?.</code>, <code>?:</code>), data classes (with <code>copy()</code>), sealed classes for modelling states like Loading/Success/Error, and <b>coroutines</b> for asynchronous code with <b>structured concurrency</b>: work launched in <code>viewModelScope</code> is cancelled with the ViewModel, and blocking work moves to <code>Dispatchers.IO</code>. <b>Flow</b> and StateFlow stream values over time.</p><p><b>Jetpack Compose</b> builds UI from composable functions of state; when state they read changes, they <b>recompose</b>. State is <b>hoisted</b> into a <b>ViewModel</b>, which survives rotation, and the app follows <b>unidirectional data flow</b>: UI events go up, immutable state comes down. Repositories hide data sources (Room for SQLite, Retrofit/Ktor for the network), Hilt provides dependency injection, and WorkManager runs deferrable background work.</p>`,
gl:[["null safety","Kotlin's type-level distinction between nullable (T?) and non-null (T) types."],["data class","A Kotlin class for holding data, with equals, hashCode and copy() generated."],["sealed class","A closed set of subclasses, ideal for UI states."],["composable","A function annotated @Composable that emits UI."],["recomposition","Re-running composables whose read state changed."],["ViewModel","A lifecycle-aware holder of UI state that survives configuration changes."],["coroutine scope","The lifetime that owns coroutines; cancelling it cancels them all."],["repository","A class that hides where data comes from (database, network, cache)."]],
q:[{q:"What happens to an Android app's state on rotation and on process death, and how do you handle each?",a:`<p>Rotation (a configuration change) destroys and recreates the activity, but the ViewModel survives, so state held there is kept. Process death (the OS kills the backgrounded app to reclaim memory) destroys the ViewModel too; when the user returns, Android recreates the activity and restores the saved instance state. Keep small UI state (IDs, form input, scroll position) in <code>SavedStateHandle</code> or <code>rememberSaveable</code>, and persistent data in a database. Test by enabling "Don't keep activities" or killing the process from the developer tools.</p>`},
 {q:"How would you structure the data layer of an Android app that shows a list from an API and works offline?",a:`<p>A repository exposes a <code>Flow</code> of items read from a Room database, which is the single source of truth. A refresh function fetches from the API (Retrofit, on Dispatchers.IO) and writes the results into Room; the Flow then emits the new data automatically. The ViewModel collects the Flow into a StateFlow of UI state (loading, data, error) and triggers refreshes. WorkManager can sync periodically with network constraints. This gives instant offline display and one consistent data path.</p>`}],
exr:"xi29",
vbest:{y:"6_wK_Ud8--0",t:"The Jetpack Compose Beginner Crash Course 💻  (Android Studio Tutorial)",c:"Philipp Lackner",m:"48:28"},
vmore:[["Jetpack Compose course (Android developers)","https://developer.android.com/courses/jetpack-compose/course","Google's official Compose pathway"],["Guide to app architecture","https://developer.android.com/topic/architecture","UI layer, data layer, unidirectional data flow"]]});

MORE({id:"mobile.lifecycle",
hook:{s:`<p>A user starts uploading a 2-minute video, switches to reply to a message, and comes back ten minutes later. The upload is stuck at 40%, and the half-written caption is gone. Nothing crashed: the operating system simply suspended the app in the background, then killed it to free memory, exactly as it is designed to do.</p>`,
 q:`What does the OS do to your app when the user leaves it, and how do you keep work and state from being lost?`,
 a:`apps move through foreground, background, suspended and terminated states, often without warning; you save state when backgrounded, restore it on launch, and hand long or deferrable work to system schedulers (WorkManager, BGTaskScheduler, background URL sessions) instead of running it yourself. You'll learn both lifecycles, state restoration, and the background-work options.`},
obj:["Trace the Android activity lifecycle (onCreate → onDestroy) and the iOS app states, and say what to do in each","Save and restore UI state across backgrounding and process death","Choose the right background mechanism: WorkManager, foreground services, BGTaskScheduler, background transfers, push"],
pit:["Assuming the app keeps running in the background: it is suspended within seconds and may be killed without any callback.","Saving state only in onDestroy or on termination: those may never be called. Save when going to the background (onStop, scenePhase .background).","Polling a server on a timer in the background: the OS stops it and it drains the battery. Use push or scheduled work.","Uploading big files from your own process: use a background transfer (URLSession background config, WorkManager) that the OS continues for you."],
mcq:[["In which Android callback should an activity reliably save unsaved work?",["<code>onDestroy</code>, just before it's removed","<code>onStop</code>, when it leaves the screen","<code>onCreate</code>, when it's built again"],1,"After <code>onStop</code> the process may be killed without <code>onDestroy</code> ever running. Save important data when the activity stops, or as the user edits. <code>onCreate</code> is the place to restore it."],
 ["What happens to a typical iOS app a few seconds after the user goes to the home screen?",["It keeps running, but more slowly than in the foreground","It's suspended: it stays in memory, but its code stops running","It's closed, and the next launch starts from the beginning"],1,"Apps get a short time to finish up, then are suspended. If memory runs low, the system ends suspended apps without notice, and the next launch is then a cold start. Otherwise the app continues where it was."],
 ["Which is the right tool to upload logs once a day when the device is charging and on Wi-Fi (Android)?",["A background thread that checks the conditions in a loop","A WorkManager job with charging and Wi-Fi as constraints","A foreground service that waits until the phone is charging"],1,"WorkManager keeps the job across reboots and runs it when the constraints hold (for Wi-Fi: an unmetered network), which saves battery. A thread of your own ends with the app's process, and foreground services are for ongoing work the user can see, like navigation or music."],
 {k:"out",q:"What does this print? (An Android activity's lifecycle as a state machine.)",code:R`T = {("created", "start"): "started", ("started", "resume"): "resumed",
     ("resumed", "pause"): "started", ("started", "stop"): "stopped",
     ("stopped", "start"): "started", ("stopped", "destroy"): "destroyed"}
state, seen = "created", []
for e in ["start", "resume", "pause", "stop", "start", "resume", "pause"]:
    state = T[(state, e)]
    seen.append(state[0])
print("".join(seen), state)`,a:"srsssrs started",why:"Going to another app pauses then stops the activity; returning starts and resumes it again. Here it ends paused (started but not resumed), as when a dialog or the multi-window switcher covers it."},
 {k:"out",q:"What does this print? (Which deferred jobs run, and when?)",code:R`jobs = {"backup": {"charging", "unmetered"}, "sync": {"unmetered"}, "report": set()}
timeline = [(9, {"unmetered"}), (13, set()), (23, {"charging", "unmetered"})]

def first_run(needs):
    return next((t for t, ok in timeline if needs <= ok), None)

print({name: first_run(needs) for name, needs in jobs.items()})`,a:"{'backup': 23, 'sync': 9, 'report': 9}",why:"Each job runs at the first check where all its constraints are satisfied (<code>needs &lt;= ok</code> is a subset test). The backup waits until night, when the phone is charging on Wi-Fi."},
 {k:"val",q:"The OS kills the app in the background. What does the restored screen show?",code:R`saved = {}
def on_background(screen): saved.update(screen)      # save when leaving
def on_launch(): return dict(saved) or {"draft": "", "tab": "home"}

screen = {"draft": "See you at 6", "tab": "chat"}
on_background(screen)
screen = None                                         # process killed
restored = on_launch()["draft"]`,a:"See you at 6",ev:"restored",why:"Because state was saved when the app went to the background, a cold relaunch can restore it, and the user never notices the process died. Saving on termination wouldn't work: killed apps get no callback."},
 {k:"pick",q:"A photo-upload feature, modelled in Python. Which line will fail once the app is backgrounded?",code:R`def on_share_tapped(photo):
    queue_upload_job(photo, constraints={"network"})   # OS-managed job

def on_upload_tapped(photo):
    start_thread_and_loop_until_sent(photo)            # app's own thread`,o:["line 2","line 5"],a:1,why:"The app's own thread is frozen when the app is suspended and dies with the process. Work that must finish should be handed to the system (WorkManager, a background URLSession), which keeps it alive and retries."}],
sum:`<p>Mobile operating systems manage app lifetimes aggressively to save battery and memory. An Android <b>activity</b> goes onCreate → onStart → onResume (interactive) → onPause → onStop (not visible) → onDestroy, and is also destroyed and recreated on configuration changes. An iOS app moves between active, inactive, background (a few seconds of execution) and <b>suspended</b>, and suspended apps are <b>terminated</b> under memory pressure with no callback. So: save state when going to the background, restore it on launch, and release resources (camera, location) when not visible.</p><p>For work outside the foreground, use what the OS provides: <b>WorkManager</b> (Android) for deferrable, guaranteed jobs with constraints; <b>foreground services</b> with a visible notification for ongoing user-visible work; <b>BGTaskScheduler</b> (iOS) for opportunistic refresh and processing; <b>background transfer sessions</b> for big uploads and downloads; and <b>push notifications</b> instead of polling.</p>`,
gl:[["lifecycle","The sequence of states an app or screen goes through, with callbacks at each transition."],["configuration change","A change like rotation or language that recreates Android activities."],["suspended","An app kept in memory but not executing."],["process death","The OS killing a backgrounded app to reclaim memory."],["state restoration","Recreating the user's screen after the app was killed."],["WorkManager","Android's API for deferrable, guaranteed background work with constraints."],["foreground service","Android work that keeps running with a visible notification (music, navigation)."],["BGTaskScheduler","iOS API for scheduling background refresh and processing tasks."]],
q:[{q:"What's the difference between onPause and onStop on Android, and what belongs in each?",a:`<p><b>onPause</b> runs when the activity loses focus but may still be partly visible (a dialog, multi-window); it should be very quick: pause animations, video or the camera preview. <b>onStop</b> runs when it's no longer visible; do heavier clean-up there and save data that must survive, since the process may be killed afterwards without onDestroy. In Compose and modern code, lifecycle-aware components (LifecycleObserver, collectAsStateWithLifecycle) handle much of this automatically.</p>`},
 {q:"A cooking app counts down 10 minutes. After 90 seconds, you switch to another app and come back 12 minutes later. The timer still shows about 8:30. What went wrong?",a:R`<p>The app counts the seconds itself, and nobody counts while it's asleep. Soon after you leave, the phone pauses the app and its timer. Later it goes on where it stopped.</p>
<p>The cure: don't count, calculate. At the start, the app works out when the time is up, say at 18:10, and saves that on the disk. The screen shows that moment minus now. That's right after any break, even if the system has closed the app.</p>
<p>Now the number is right, but the cake still burns: at 18:10 the app is asleep and can't ring. So at the start, it also asks the system to ring at that moment. On Android, that's an alarm (<code>AlarmManager</code>), on the iPhone a local notification or, since iOS 26, an alarm too (AlarmKit). That only works if the user allows it, and newer Android versions want one more permission for an exact alarm.</p>`,f:[["During these ten minutes, somebody sets the phone's clock one hour ahead. What does the timer show?","Zero, although the cake needs some more minutes: for the phone, 18:10 is long past. So a short timer is better measured with the time since the phone was switched on (on Android <code>elapsedRealtime</code>). Nobody can set that clock, and it goes on while the phone sleeps. After a restart it begins again at zero, so I save the normal time as well."],["The timer should also run on the locked screen, with a new number every second. How, if the app is asleep?","The app hands over the moment when the time is up, and the system counts down by itself. On the iPhone, a Live Activity can do that, on Android a notification with a chronometer. It's the same idea again: whoever knows the end doesn't need the app for every number."]]}],
exr:"xi30",
vbest:{y:"SJw3Nu_h8kk",t:"Activities & the Activity Lifecycle - Android Basics 2023",c:"Philipp Lackner",m:"12:47"},
vmore:[["The activity lifecycle (Android developers)","https://developer.android.com/guide/components/activities/activity-lifecycle","every callback and what to do in it"],["Managing your app's life cycle (Apple)","https://developer.apple.com/documentation/uikit/managing-your-app-s-life-cycle","iOS app states and transitions"],["Persistent work with WorkManager","https://developer.android.com/develop/background-work/background-tasks/persistent","constraints, retries and chaining"]]});

MORE({id:"mobile.rn",
hook:{s:`<p>A web team ships its first React Native app in two months, reusing their React skills and half their business logic. Then the product feed, with 5,000 posts and images, stutters on mid-range Android phones and memory climbs as users scroll. The fix isn't to rewrite in native: it's understanding what React Native actually renders and when.</p>`,
 q:`How does React Native turn React components into a native app, and how do you keep it fast?`,
 a:`your components run in a JavaScript engine (Hermes) and describe real native views; the New Architecture (JSI, Fabric, TurboModules) connects JS and native code directly. Performance comes from rendering less: virtualised lists, memoisation to skip re-renders, and animations on the UI thread. You'll learn the architecture, Expo, lists, re-renders and native modules.`},
obj:["Explain how React Native renders native views from React components, and what JSI, Fabric and TurboModules changed","Keep lists and re-renders cheap with virtualisation (FlatList/FlashList) and memoisation","Decide when to use Expo, native modules, or a fully native app"],
pit:["Rendering a long list with map() inside a ScrollView: every item is mounted at once. Use FlatList or FlashList.","Passing new object or function props every render (style={{...}}, onPress={() => ...}): memoised children re-render anyway. Use useMemo/useCallback where it matters, or let the React Compiler do it (new Expo projects have it switched on).","Running animations on the JS thread: they stutter when JS is busy. Use the native driver or Reanimated.","Treating it as a web view: there's no DOM or CSS; layout is Flexbox via Yoga, styling with JS objects."],
mcq:[["How does React Native differ from a web-view (hybrid) app?",["It draws every button and list itself on a canvas","It shows the platform's own buttons and lists, not HTML","It translates your JavaScript into Swift and Kotlin code"],1,"A <code>&lt;View&gt;</code> becomes a UIView or an Android View. That's why it feels native, and why web APIs like the DOM aren't available. Your JavaScript isn't translated: it runs in an engine (Hermes). Drawing everything itself is what Flutter does."],
 ["What did the New Architecture's JSI replace?",["The engine that runs the JavaScript code","The bridge that sent every call as a JSON message","The layout engine that turns Flexbox into positions"],1,"The old bridge serialised every message to JSON and sent it asynchronously. JSI exposes native objects to JS directly, which made Fabric (the new renderer) and lazily loaded TurboModules possible. Hermes still runs the code, and Yoga still does the layout."],
 ["When is React Native a poor choice?",["When the app has to show lists with thousands of rows","When the app is mostly custom graphics or video processing","When the app needs device features such as the camera"],1,"Games, complex AR or audio and video processing push most work into native code anyway; then the cross-platform layer adds cost without much sharing. The same goes for apps that need every new platform feature on its first day. Long lists work well when they're virtualised, and the camera is reached through a native module."],
 {k:"out",q:"What does this print? (Which rows does a virtualised list render?)",code:R`from bisect import bisect_right
heights = [80] * 1000
tops = [i * 80 for i in range(1000)]

def visible(scroll_y, viewport_h, overscan=2):
    first = bisect_right(tops, scroll_y) - 1
    last = bisect_right(tops, scroll_y + viewport_h - 1) - 1
    return max(0, first - overscan), min(999, last + overscan)

print(visible(0, 640), visible(4000, 640))`,a:"(0, 9) (48, 59)",why:"Only about a dozen of the 1000 rows are mounted at any time: those intersecting the viewport plus a few overscan rows on each side for smooth scrolling. That's what FlatList and FlashList do."},
 {k:"out",q:"What does this print? (React.memo with shallow prop comparison.)",code:R`def shallow_equal(a, b):
    return a.keys() == b.keys() and all(a[k] is b[k] or a[k] == b[k] and
        isinstance(a[k], (int, str, bool)) for k in a)

style = {"color": "red"}
history = [{"title": "Hi", "style": style}, {"title": "Hi", "style": style},
           {"title": "Hi", "style": {"color": "red"}}, {"title": "Yo", "style": style}]
renders = 1 + sum(not shallow_equal(p, q) for p, q in zip(history, history[1:]))
print(renders)`,a:"3",why:"The second props are identical, so the render is skipped. The third has an equal-looking but new style object (a different reference), so it re-renders, just like an inline style={{...}} in JSX. The fourth changes the title."},
 {k:"val",q:"An Expo over-the-air update must match the installed binary's runtime version. Which installed apps get update 'u2' (runtime '1.4')?",code:R`installs = {"phone-a": "1.4", "phone-b": "1.3", "phone-c": "1.4", "phone-d": "1.5"}
update = {"id": "u2", "runtime": "1.4"}
receivers = sorted(d for d, rt in installs.items() if rt == update["runtime"])`,a:"['phone-a', 'phone-c']",ev:"receivers",why:"Over-the-air updates can only change JavaScript and assets. If the native code differs (a different runtime version), the JS might call native modules that don't exist, so updates are matched to compatible binaries only."},
 {k:"pick",q:"This screen (React Native code shown as a description) stutters with 5,000 posts. Which line is the main cause?",code:R`1  const posts = usePosts();
2  return <ScrollView>{posts.map(p => <Post key={p.id} post={p} />)}</ScrollView>;
3  // Post is wrapped in React.memo
4  // images use a caching image component`,o:["line 1","line 2","line 3","line 4"],a:1,why:"Mapping 5,000 items inside a ScrollView mounts all of them at once (memory, slow first render). A virtualised FlatList/FlashList renders only what's on screen and recycles views."}],
sum:`<p><b>React Native</b> runs your React components in a JavaScript engine (<b>Hermes</b>) and turns them into real native views (UIView, Android View), laid out with Flexbox by the Yoga engine. The <b>New Architecture</b> (default since 0.76) replaced the asynchronous JSON bridge with <b>JSI</b> (direct calls between JS and C++), the <b>Fabric</b> renderer and lazily loaded <b>TurboModules</b>. <b>Expo</b> adds tooling, cloud builds, a large module library and <b>over-the-air</b> JavaScript updates (only for binaries with a matching runtime version, and within store rules).</p><p>Performance is mostly about doing less: <b>virtualised lists</b> (FlatList, FlashList) mount only visible rows; <b>memoisation</b> (React.memo, useMemo, useCallback) skips re-renders when props are shallowly equal; animations run on the UI thread (Reanimated, native driver); images are cached and sized. When you need platform features or heavy computation, write a native module, and if most of the app would be native code, consider going native.</p>`,
gl:[["Hermes","The JavaScript engine optimised for React Native (ahead-of-time bytecode)."],["JSI","JavaScript Interface: direct, synchronous calls between JS and native C++."],["Fabric","React Native's new rendering system."],["TurboModules","Native modules loaded lazily through JSI."],["Expo","A framework and toolchain on top of React Native."],["OTA update","Over-the-air update of JavaScript and assets without a store release."],["virtualised list","A list that renders only the rows near the viewport."],["React.memo","Skips re-rendering a component when its props are shallowly equal."]],
q:[{q:"How would you diagnose and fix a slow, janky list in React Native?",a:`<p>Profile first: React DevTools profiler for re-renders, the performance monitor for JS vs UI frame rates. Typical fixes: use FlatList/FlashList instead of ScrollView + map; give stable <code>keyExtractor</code> keys and, with fixed heights, <code>getItemLayout</code>; wrap rows in React.memo and keep their props stable (no inline objects/functions); tune <code>windowSize</code> and batch settings; use cached, correctly sized images; move heavy work off the render path; and check it in a release build, since dev mode is much slower.</p>`},
 {q:"What can and can't you ship with an over-the-air update?",a:`<p>OTA updates (Expo Updates, CodePush-style) replace the JavaScript bundle and assets, so you can fix logic and UI bugs without store review. You can't change native code: new native modules, SDK upgrades, permissions or entitlements need a new binary, which is why updates are tied to a runtime version. Store rules also forbid changing the app's core purpose via OTA. Use staged rollouts and the ability to roll back, because a bad bundle reaches everyone quickly.</p>`}],
exr:"xi31",
vbest:{y:"gvkqT_Uoahw",t:"React Native in 100 Seconds",c:"Fireship",m:"2:17"},
vmore:[["About the New Architecture (React Native docs)","https://reactnative.dev/architecture/overview","JSI, Fabric and TurboModules explained by the core team"],["Optimizing FlatList configuration","https://reactnative.dev/docs/optimizing-flatlist-configuration","the official list-performance guide"],["Expo documentation","https://docs.expo.dev/","tooling, builds and over-the-air updates"]]});

MORE({id:"mobile.flutter",
hook:{s:`<p>A Flutter app looks identical on an iPhone, a budget Android phone and in a browser, down to the pixel. That's its selling point, and also why an iOS user notices that the text-selection handles don't feel quite native. Meanwhile one screen drops frames because tapping a button rebuilds a widget tree of 2,000 nodes. Both facts follow from one design decision: Flutter draws everything itself.</p>`,
 q:`How does Flutter turn widgets into pixels, and how do you keep rebuilds and layout cheap?`,
 a:`immutable widgets describe the UI, long-lived elements and render objects do the work, and Flutter's own engine paints every pixel; layout passes constraints down and sizes up in one pass. You'll learn the three trees, constraints, setState and state management, const widgets, and the trade-offs of owning the renderer.`},
obj:["Explain Flutter's widget, element and render-object trees and why rebuilding widgets is cheap","Apply the layout rule 'constraints go down, sizes go up, parent sets position'","Limit rebuilds with const widgets, small stateful widgets and a state-management approach (Provider, Riverpod, Bloc)"],
pit:["Calling setState high in the tree for a small change: everything below rebuilds. Push state down or use a scoped state solution.","Unbounded constraints (a ListView inside a Column without Expanded): the 'RenderBox was not laid out' and overflow errors.","Doing expensive work in build(): build can run every frame; compute in initState, models or isolates.","Forgetting const constructors for static widgets: they're rebuilt for nothing."],
mcq:[["What does it mean that Flutter 'draws its own UI'?",["It shows HTML pages in its own built-in browser","It paints every pixel itself, without the platform's controls","It gives the platform's controls its own colours and fonts"],1,"Flutter's engine paints every widget onto a canvas. That gives the same result everywhere and full control over animation, but what the platform's own controls bring along (their look, text input, accessibility), Flutter has to build again itself."],
 ["Why is rebuilding widgets cheap in Flutter?",["Widgets are cached, so <code>build()</code> runs only once","Widgets are light descriptions, and the heavy render objects stay","Widgets are changed in place, so no new objects are created"],1,"Rebuilding creates small, immutable objects. Long-lived elements compare the old widgets with the new ones, and the expensive layout and paint only happen for render objects whose configuration actually changed."],
 ["What is Flutter's layout rule?",["The child picks its size and position, and the parent adapts to it","The parent sets limits, the child picks its size, the parent places it","The parent decides both the size and the position of each child"],1,"In short: constraints go down, sizes go up, and the parent sets the position. The constraints are a minimum and maximum width and height, and the child picks a size within them. One pass, no back-and-forth, which keeps layout fast."],
 {k:"out",q:"What does this print? (A Row with fixed and flexible children.)",code:R`def layout_row(children, max_width):
    fixed = sum(c.get("width", 0) for c in children)
    remaining = max(0, max_width - fixed)
    total_flex = sum(c.get("flex", 0) for c in children)
    return [c["width"] if "width" in c else remaining * c["flex"] // total_flex
            for c in children]

print(layout_row([{"width": 56}, {"flex": 2}, {"flex": 1}, {"width": 56}], 392))`,a:"[56, 186, 93, 56]",why:"Fixed children take their width first; the remaining 280 px is shared by flex 2:1, as Expanded(flex: …) does. (Flutter also hands leftover pixels from rounding to children.)"},
 {k:"out",q:"What does this print? (Which widgets rebuild after setState?)",code:R`tree = {"Page": ["AppBar", "Body"], "AppBar": ["Title"],
        "Body": ["Counter", "Ad"], "Counter": ["Text"]}
const = {"AppBar", "Ad"}
def rebuilt(changed):
    out, stack = [], [changed]
    while stack:
        w = stack.pop()
        if w == changed or w not in const:
            out.append(w); stack += tree.get(w, [])
    return sorted(out)

print(rebuilt("Page"), rebuilt("Counter"))`,a:"['Body', 'Counter', 'Page', 'Text'] ['Counter', 'Text']",why:"setState rebuilds the widget and its subtree, but const widgets (created once, identical every time) are skipped with their subtrees. Calling setState in the small Counter widget instead of the Page rebuilds two widgets instead of four."},
 {k:"val",q:"A child is given loose constraints by its parent and wants 500×80. What size does it get?",code:R`def clamp(v, lo, hi):
    return max(lo, min(hi, v))

constraints = {"min_w": 0, "max_w": 360, "min_h": 48, "max_h": 640}
wanted = (500, 80)
size = (clamp(wanted[0], constraints["min_w"], constraints["max_w"]),
        clamp(wanted[1], constraints["min_h"], constraints["max_h"]))`,a:"(360, 80)",ev:"size",why:"A child must choose a size within its constraints, so its 500 px width is clamped to 360. In a Row of fixed children that don't fit, this shows up as the yellow-and-black overflow stripes."},
 {k:"pick",q:"This build method (Dart shown as a description) janks every frame. Which line is the problem?",code:R`1  Widget build(BuildContext context) {
2    final sorted = List.of(items)..sort(byScore);   // 20,000 items
3    return ListView.builder(itemCount: sorted.length,
4        itemBuilder: (c, i) => ItemTile(sorted[i]));
5  }`,o:["line 2","line 3","line 4"],a:0,why:"build can run on every frame during animations, so sorting 20,000 items there repeats the work constantly. Sort once when the data changes (in the model or state class), or in an isolate for big jobs. ListView.builder itself is the right, lazy choice."}],
sum:`<p><b>Flutter</b> apps are written in Dart. You build an immutable <b>widget</b> tree; Flutter keeps a parallel tree of long-lived <b>elements</b> that diff new widgets against old ones, and <b>render objects</b> that do layout and painting. Its own engine (<b>Impeller</b> on phones, Skia in the browser) paints every pixel instead of using platform controls, so the UI is consistent across iOS, Android, web and desktop, and platform conventions must be imitated. Dart compiles ahead of time for release builds and supports <b>hot reload</b> during development.</p><p>Layout follows one rule: <b>constraints go down, sizes go up, the parent sets the position</b>. Rows and Columns give fixed children their size and share the rest by flex. <code>setState</code> rebuilds a widget's subtree, so keep stateful widgets small and low in the tree, use <b>const</b> widgets, keep build() cheap, and use a state-management approach (Provider, Riverpod, Bloc) so only the widgets that depend on some state rebuild. Heavy computation goes to isolates.</p>`,
gl:[["widget","An immutable description of part of the UI."],["element","The long-lived instance of a widget in the tree, which manages updates."],["render object","The object that performs layout, painting and hit testing."],["constraints","Minimum and maximum width and height a parent gives a child."],["setState","Marks a StatefulWidget dirty so its subtree rebuilds."],["const widget","A widget created at compile time and reused, so Flutter can skip it when its parent rebuilds."],["Impeller","Flutter's rendering engine on iOS and Android. In the browser Flutter still paints with Skia, the engine that came before it."],["isolate","A Dart thread with its own memory, used for heavy work."]],
q:[{q:"How would you choose a state-management approach in Flutter?",a:`<p>For state local to one widget (a toggle, an animation), <code>setState</code> is fine. For shared app state, use something that scopes rebuilds to dependants and keeps logic testable: Provider or Riverpod (dependency injection plus reactive state, Riverpod being compile-safe and testable), or Bloc/Cubit for explicit event → state flows in larger teams. Criteria: team familiarity, testability, how much boilerplate you accept, and consistency across the codebase; mixing several approaches is the real problem.</p>`},
 {q:"How do you find and fix dropped frames in a Flutter app?",a:`<p>Profile in profile mode (not debug) with Flutter DevTools: the frame chart shows whether the UI thread (build/layout) or the raster thread (painting) is over budget. UI-thread fixes: fewer rebuilds (const widgets, smaller stateful widgets, selective listeners), lazy lists (ListView.builder), moving heavy work to isolates. Raster fixes: avoid unnecessary saveLayer/opacity/clip effects, use RepaintBoundary to isolate frequently changing parts, and size images to what's displayed.</p>`}],
exr:"xi32",
vbest:{y:"lHhRhPV--G0",t:"Flutter in 100 seconds",c:"Fireship",m:"2:10"},
vmore:[["How Flutter renders Widgets (Flutter team talk, video)","https://www.youtube.com/watch?v=996ZgFRENMs","widgets, elements and render objects explained by the Flutter team"],["Flutter architectural overview","https://docs.flutter.dev/resources/architectural-overview","the engine, layers and rendering pipeline"],["Inside Flutter","https://docs.flutter.dev/resources/inside-flutter","why rebuilds and layout are fast"]]});

MORE({id:"mobile.pwa",
hook:{s:`<p>A commuter opens a news site on the train; the tunnel kills the signal and they get the browser's dinosaur. The same publisher's other site, a PWA, opens instantly from the home screen, shows the articles cached this morning and queues their comment to send later. Both are "just websites". The difference is a manifest file and a few dozen lines of service-worker code.</p>`,
 q:`What turns a website into an installable, offline-capable app, and which caching strategy fits which content?`,
 a:`a PWA is served over HTTPS with a web app manifest (so it can be installed) and a service worker that intercepts requests (so it can work offline). You'll learn the install requirements, the service worker lifecycle, the main caching strategies (cache-first, network-first, stale-while-revalidate), updates, and the limits of PWAs, especially on iOS.`},
obj:["List what makes a web app installable (HTTPS and a manifest with name, icons, start_url and display mode), and what a service worker adds","Choose cache-first, network-first or stale-while-revalidate for each kind of resource","Explain the service worker lifecycle and update flow, and the platform limits of PWAs compared with native apps"],
pit:["Caching everything cache-first: users get stale data forever. Match the strategy to the content.","Forgetting to version caches: old assets never get replaced, or old and new files mix. Change the cache name and clean up in activate.","Expecting a new service worker to take over immediately: it waits until all tabs using the old one close (unless you call skipWaiting and handle it).","Assuming PWAs get every native feature: background execution, some device APIs and store presence are limited, especially on iOS."],
mcq:[["What does a service worker do?",["Tells the browser the app's name, its icons and its start page","Sits between the page and the network, and can answer from a cache","Runs long calculations, so that the page itself stays responsive"],1,"It runs in the background and catches the requests of the pages in its scope. That way a site can work offline and choose its own caching, and it can receive web pushes. The name and the icons come from the manifest, and long calculations are a job for a web worker."],
 ["Which strategy suits a news article list that should be fresh when online but still available offline?",["cache-first: ask the network only if nothing is cached","network-first: use the cache only if the network fails","stale-while-revalidate: show the cached list, refresh it for next time"],1,"Network-first gives the latest data online and the last saved copy offline. Cache-first suits versioned static assets; stale-while-revalidate suits things where speed matters more than perfect freshness."],
 ["Why does an updated service worker often not activate right away?",["It waits until the old version's cache has expired","It waits until no open tab uses the old version any more","It waits until the manifest gets a new version number"],1,"The waiting phase protects running pages: one page never mixes two versions. Apps commonly show 'New version available, reload' and then call <code>skipWaiting</code>. Neither the cache nor the manifest decides when the new version takes over."],
 {k:"out",q:"What does this print? (Three caching strategies against an offline network.)",code:R`cache = {"/app.js": "v1", "/feed": "feed@08:00"}
network = {}                     # offline: nothing reachable

def get(strategy, url):
    if strategy == "cache-first":
        return cache.get(url) or network.get(url) or "error"
    if strategy == "network-first":
        return network.get(url) or cache.get(url) or "error"

print(get("cache-first", "/app.js"), get("network-first", "/feed"),
      get("network-first", "/profile"))`,a:"v1 feed@08:00 error",why:"Offline, both strategies fall back to whatever is cached; a URL that was never cached can't be served, so the app should show its own offline page instead of the browser's error."},
 {k:"out",q:"What does this print? (Stale-while-revalidate across two visits.)",code:R`cache, network = {"/prices": "old"}, {"/prices": "new"}
log = []

def swr(url):
    response = cache.get(url)          # answer immediately from cache
    if url in network:
        cache[url] = network[url]      # refresh the cache in the background
    return response

log.append(swr("/prices")); log.append(swr("/prices"))
print(log)`,a:"['old', 'new']",why:"The first visit is instant but shows the cached (stale) value while the cache is refreshed; the next visit gets the update. Good for avatars, article lists and other content where speed beats perfect freshness; bad for an account balance."},
 {k:"val",q:"Which installability problems does this manifest have?",code:R`manifest = {"short_name": "Tasks", "start_url": "/", "display": "browser",
            "icons": [{"sizes": "192x192"}]}
sizes = " ".join(i["sizes"] for i in manifest["icons"])
problems = []
if manifest.get("display") not in ("standalone", "fullscreen", "minimal-ui"):
    problems.append("display")
problems += [s for s in ("192x192", "512x512") if s not in sizes]`,a:"['display', '512x512']",ev:"problems",why:"display: browser means it would open as a normal tab, and installers also expect a 512×512 icon (for splash screens and stores). Name, start_url and HTTPS are the other requirements. A service worker used to be one too; today it is needed for working offline, not for installing."},
 {k:"pick",q:"A service worker's activate handler, sketched in Python. Which line causes stale files to pile up?",code:R`CACHE = "app-v7"
def on_activate(cache_names, delete):
    for name in cache_names:
        if name == CACHE:
            delete(name)`,o:["line 1","line 3","line 4","line 5"],a:2,why:"It deletes the current cache and keeps all the old ones. The clean-up should delete every cache whose name is <b>not</b> the current version: <code>if name != CACHE</code>."}],
sum:`<p>A <b>progressive web app</b> is a website with three extra ingredients: <b>HTTPS</b>, a <b>web app manifest</b> (name/short_name, icons including 192 and 512 px, start_url, display: standalone) so the browser can install it to the home screen, and a <b>service worker</b>, a background script that intercepts the page's network requests. The service worker installs (pre-caching the app shell), waits, activates (deleting old caches) and then handles fetch events; updates wait until old tabs close unless the app calls skipWaiting.</p><p>Choose a caching strategy per resource: <b>cache-first</b> for versioned static assets, <b>network-first</b> for content that should be fresh but available offline, <b>stale-while-revalidate</b> when speed matters more than freshness, network-only for sensitive data. Background sync queues actions made offline, and web push works on Android and on iOS 16.4+ for installed apps. Limits remain: restricted background execution and device APIs (especially on iOS) and no store presence by default.</p>`,
gl:[["PWA","Progressive web app: an installable, offline-capable website."],["web app manifest","A JSON file describing the app's name, icons, start URL and display mode."],["service worker","A background script that intercepts network requests for its scope."],["app shell","The minimal HTML, CSS and JS needed to show the UI, cached for offline start."],["cache-first","Serve from cache, fall back to the network."],["network-first","Try the network, fall back to the cache."],["stale-while-revalidate","Serve from cache immediately and update the cache in the background."],["skipWaiting","Lets a new service worker activate without waiting for old tabs to close."]],
q:[{q:"How do you ship an update to a PWA without users getting stuck on old code?",a:`<p>Version the build (hashed asset file names and a versioned cache name). The new service worker pre-caches the new assets in install, then waits; the page listens for the waiting worker and shows 'Update available', and on click posts a message that calls <code>skipWaiting()</code>, then reloads when <code>controllerchange</code> fires. In activate, delete caches from old versions. Serve the service worker file itself with no-cache headers so the browser notices changes quickly.</p>`},
 {q:"When would you build a PWA instead of a native app, and when not?",a:`<p>A PWA fits content and tool apps where reach matters (one codebase, no install friction, shareable URLs, instant updates, SEO), and internal or B2B tools. Choose native (or cross-platform) when you need deep device integration (Bluetooth on iOS, background location, widgets, rich background processing), the best performance, App Store discovery, or reliable push on older iOS. Many products do both: a PWA for reach and a native app for engaged users.</p>`}],
exr:"xi33",
vbest:{y:"sFsRylCQblw",t:"Progressive Web Apps in 100 Seconds // Build a PWA from Scratch",c:"Fireship",m:"8:10"},
vmore:[["Learn PWA (web.dev)","https://web.dev/learn/pwa/","the full course from the Chrome team"],["Progressive web apps (MDN)","https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps","reference for manifests, service workers and APIs"],["Caching strategies overview (Workbox)","https://developer.chrome.com/docs/workbox/caching-strategies-overview","each strategy with diagrams"]]});

MORE({id:"mobile.sd",
hook:{s:`<p>"Design a notes app" sounds like a backend interview question, until the interviewer adds: it must work on a plane, sync across a phone and a tablet, never lose an edit, and not drain the battery. Suddenly the interesting parts are on the device: a local database, a queue of pending changes, conflicts when two devices edit the same note, and an API that last year's app version can still talk to.</p>`,
 q:`How do you design a mobile app's architecture for offline use, sync, conflicts and long-lived app versions?`,
 a:`the local database is the source of truth for the UI; a sync engine pushes a queue of local changes (with retries and idempotency keys) and pulls server changes since a cursor; conflicts are resolved by last-writer-wins, field-level merges or CRDTs; and APIs are versioned for old clients. You'll learn offline-first design, sync protocols, conflict strategies, pagination and caching, and rollout safety.`},
obj:["Design an offline-first client: local persistence as the source of truth, an outbox of pending mutations, background sync","Implement delta sync with cursors and idempotent, retried uploads, and choose a conflict-resolution strategy","Address mobile-specific concerns: pagination, image caching, battery and data budgets, API versioning, staged rollouts"],
pit:["Making the network the source of truth for the UI: every screen breaks offline and feels slow online.","Retrying uploads without idempotency keys: a timeout after the server applied a change creates duplicates.","Last-writer-wins on whole records: one device's edit to the title silently erases another's edit to the body.","Using device clocks for ordering without care: they drift and can be set by the user; prefer server versions or hybrid logical clocks."],
mcq:[["In an offline-first app, what does the UI read from?",["The server, with the local copy as a fallback when offline","The local database, which a sync engine keeps up to date","A memory cache, which each launch fills from the server"],1,"Reading locally makes the app instant and offline-capable. Sync runs separately, writing server changes into the database, and the UI observes the database."],
 ["Why send an idempotency key with each queued mutation?",["So that the server applies the changes in the right order","So that the server applies a repeated request only once","So that the server can tell which device sent the change"],1,"Mobile requests often time out after the server has already processed them. Retrying with the same key returns the original result instead of creating a duplicate."],
 ["What's the main weakness of whole-record last-writer-wins?",["The user has to choose between two versions after each conflict","An edit to one field can wipe out an edit to another field","The record stays locked until every device has synced"],1,"The later write replaces the whole record, even the fields it didn't mean to change. Field-level merging keeps both edits when they touch different fields; CRDTs or operational transforms handle concurrent edits to the same text."],
 {k:"out",q:"What does this print? (Field-level last-writer-wins.)",code:R`server = {"title": ("Groceries", 100), "body": ("milk", 100)}
queue = [("title", "Shopping", 90), ("body", "milk, eggs", 120), ("title", "Food", 130)]
applied = 0
for field, value, t in queue:
    if t > server[field][1]:
        server[field] = (value, t)
        applied += 1
print(server["title"][0], server["body"][0], applied)`,a:"Food milk, eggs 2",why:"Each field keeps its newest write: the stale title edit (time 90) is rejected, the body edit and the later title edit win. Whole-record LWW would have kept only one of the two devices' changes."},
 {k:"out",q:"What does this print? (Coalescing an offline outbox before upload.)",code:R`outbox = [("n1", "title", "A"), ("n2", "title", "X"), ("n1", "title", "B"),
          ("n1", "body", "hi"), ("n1", "title", "C")]
last = {}
for i, (rid, field, _) in enumerate(outbox):
    last[(rid, field)] = i
kept = [outbox[i] for i in sorted(last.values())]
print(len(kept), [v for _, _, v in kept])`,a:"3 ['X', 'hi', 'C']",why:"Only the latest value per (record, field) needs sending, in the order of those last edits. Coalescing saves requests, battery and data after a long offline period."},
 {k:"val",q:"A client pulls changes since its cursor. Which ids does it receive, and what is the new cursor?",code:R`changes = [(101, "a"), (102, "b"), (103, "a"), (104, "c"), (105, "d")]  # (seq, id)
cursor, limit = 102, 2
page = [c for c in changes if c[0] > cursor][:limit]
result = ([i for _, i in page], page[-1][0] if page else cursor)`,a:"(['a', 'c'], 104)",ev:"result",why:"Delta sync asks for changes after the last sequence number it saw, a page at a time, and stores the last one as its new cursor. It's restartable: if the app dies mid-sync, it continues from the saved cursor."},
 {k:"pick",q:"An upload retry loop, in Python. Which line can create duplicate notes on the server?",code:R`def upload(note, post, new_key):
    for attempt in range(3):
        try:
            return post("/notes", note, idempotency_key=new_key())
        except TimeoutError:
            continue`,o:["line 2","line 4","line 6"],a:1,why:"A new idempotency key is generated on every attempt, so the server can't tell a retry from a new request. Generate the key once per mutation (and store it in the outbox) and reuse it for all retries."}],
sum:`<p>Mobile system design puts much of the system on the device. In an <b>offline-first</b> app the local database (SQLite, Room, Core Data/SwiftData) is the <b>source of truth</b> for the UI; user actions write locally and add a mutation to an <b>outbox</b>. A <b>sync engine</b> pushes the outbox in order with <b>idempotency keys</b> and exponential-backoff retries, and pulls server changes with <b>delta sync</b> (changes since a cursor, paged). Sync runs on launch, on foreground, on push ("you have changes") and in scheduled background work.</p><p><b>Conflicts</b> need a policy: last-writer-wins per record (simple, loses data), per field (better), server-side merges, or <b>CRDTs</b> for collaborative editing; use server versions rather than device clocks. Around that: cursor-based pagination, image caching in memory and on disk, battery and data budgets, app size, crash reporting and analytics, feature flags and <b>staged rollouts</b>, and backward-compatible, versioned APIs because old app versions stay installed for years.</p>`,
gl:[["offline-first","Designing the app to work from local data, syncing when possible."],["source of truth","The one place the UI reads authoritative data from."],["outbox","A persistent queue of local changes waiting to be uploaded."],["delta sync","Fetching only changes since the last sync, using a cursor or version."],["idempotency key","A unique id per operation so retries are applied once."],["last-writer-wins","Conflict rule keeping the write with the latest timestamp or version."],["CRDT","Conflict-free replicated data type: merges concurrent edits automatically."],["staged rollout","Releasing to a growing percentage of users so problems are caught early."]],
q:[{q:"Design the feed screen of a social app (infinite scroll, images, works on a bad connection).",a:`<p>Client: a local cache (database) of feed items that the UI observes; on open, show cached items instantly and fetch the first page in the background. Pagination with an opaque cursor (not offsets, which break when new posts arrive); prefetch the next page when the user is a few items from the end. Images: thumbnails sized for the screen and density, memory and disk caches, cancel requests for rows scrolled away, placeholders. Server: cursor-paginated endpoint returning items plus image URLs on a CDN. Handle new posts with a 'new posts' pill instead of shifting the list. Measure: time to first content, scroll jank, data usage.</p>`},
 {q:"How do you roll out a risky change in a mobile app safely?",a:`<p>Put the change behind a <b>remote feature flag</b> that's off by default, ship it in a release, and use the stores' <b>staged rollout</b> (phased release) for the binary itself. Then enable the flag for internal users, then 1%, 5%, 25%… while watching crash-free rate, key metrics and error logs, with automatic halts on regressions. The flag is also a kill switch. Keep server changes backward-compatible so old and new clients coexist, and remove the flag once it's fully rolled out.</p>`}],
exr:"xi34",
vbest:{y:"OP6JHa21We8",t:"Beginner's Guide to Mobile App System Design (+ Tips for Interviews!)",c:"Philipp Lackner",m:"37:02"},
vmore:[["Build an offline-first app (Android developers)","https://developer.android.com/topic/architecture/data-layer/offline-first","local source of truth, reads, writes and sync strategies"]]});

MORE({id:"mobile.push",
hook:{s:`<p>A chat app's users complain that message notifications arrive minutes late, sometimes twice, and that after reinstalling the app they stopped getting them at all. The backend logs say every push was "sent". Push notifications pass through Apple's or Google's servers, a per-install device token and the phone's own power management, and each step can quietly drop, delay or collapse a message.</p>`,
 q:`How does a push notification get from your server to a phone, and how do you make it reliable and respectful?`,
 a:`the app registers with APNs or FCM for a device token, sends it to your backend, and your backend asks APNs/FCM to deliver; delivery is best effort, so pushes are hints and the app fetches real data on open. You'll learn token lifecycles, payload types, priorities and collapse keys, invalid-token clean-up, preferences and quiet hours, and measuring whether notifications help.`},
obj:["Trace the push flow: permission, device token, your backend, APNs/FCM, the device","Handle tokens correctly: many devices per user, refresh on change, delete on 'unregistered' errors","Design notifications users want: priorities, collapse keys, quiet hours, rate limits, deep links, and metrics"],
pit:["Treating the push as the data: payloads are small, can be dropped or collapsed. Send a hint and sync on open.","Storing one token per user: users have several devices, and tokens change after reinstall or restore.","Never cleaning up invalid tokens: you keep sending to dead installs, and providers may throttle you.","Asking for notification permission on first launch with no context: many users decline permanently."],
mcq:[["Who actually delivers a push notification to an iPhone?",["Your server, over a connection that the app keeps open","Apple's push service (APNs), when your server asks it to","The app itself, which asks your server for news regularly"],1,"iOS suspends an app soon after the user leaves it, so the app can't keep a connection open or ask for news regularly. Only APNs keeps a connection to the device, one for all apps (on Android it's usually FCM). Your backend authenticates to it and asks it to deliver to a device token."],
 ["What should your backend do when APNs or FCM reports a token as unregistered or invalid?",["Keep the token and try again later, with growing pauses","Delete the token and stop sending to it","Ask the provider for the device's new token"],1,"The app was uninstalled or its token changed, so trying again won't help. Removing dead tokens keeps sends cheap and avoids throttling by the provider. Only the app can get a new token: it registers and uploads it on its next launch."],
 ["What does a collapse key (FCM) / apns-collapse-id do?",["Notifications with the same key are shown together as a group","A newer notification replaces an older one with the same key","A second notification with the same key is dropped as a duplicate"],1,"A sports score or '5 new messages' should replace the previous one rather than stack up. FCM's collapse key does this with messages that are still waiting, for example for a phone that is offline. One that is already shown is replaced through <code>apns-collapse-id</code> or, on Android, <code>tag</code>. Showing several notifications as a group is a different feature."],
 {k:"out",q:"What does this print? (Fan-out to a user's devices, with invalid tokens removed.)",code:R`devices = {"sam": ["tA", "tB", "tC"], "lee": ["tD"]}
invalid = {"tB"}
sent, removed = [], []
for user in ["sam", "lee"]:
    for token in devices[user]:
        (removed if token in invalid else sent).append(token)
devices = {u: [t for t in ts if t not in invalid] for u, ts in devices.items()}
print(sent, removed, devices["sam"])`,a:"['tA', 'tC', 'tD'] ['tB'] ['tA', 'tC']",why:"A user can have many devices, each with its own token; send to all of them. Tokens the provider reports as invalid are removed so future sends skip them."},
 {k:"out",q:"What does this print? (Quiet hours that wrap past midnight.)",code:R`def quiet(start, end, hour):
    if start == end:
        return False
    return start <= hour < end if start < end else (hour >= start or hour < end)

print([quiet(22, 7, h) for h in (21, 23, 3, 7)], quiet(9, 17, 12))`,a:"[False, True, True, False] True",why:"A range like 22:00–07:00 crosses midnight, so it's 'after start OR before end'. Non-urgent notifications during quiet hours are deferred; high-priority ones (security alerts) may go through."},
 {k:"val",q:"Five notifications arrive while a phone is offline. With collapse keys, which ids are still delivered?",code:R`queue = [(1, "score"), (2, None), (3, "score"), (4, "inbox"), (5, "score")]
latest, keep = {}, []
for nid, key in queue:
    if key is None:
        keep.append(nid)
    else:
        latest[key] = nid
delivered = sorted(keep + list(latest.values()))`,a:"[2, 4, 5]",ev:"delivered",why:"Only the newest notification per collapse key survives (5 for 'score', 4 for 'inbox'); notifications without a key are all kept. The user sees the current score once instead of three outdated ones."},
 {k:"pick",q:"An app's token handling, in Python. Which line causes users to stop receiving pushes after reinstalling?",code:R`def on_launch(app, backend):
    if app.stored_token is None:
        app.stored_token = app.register_for_push()
        backend.save_token(app.user, app.stored_token)

def on_token_refreshed(app, backend, token):
    app.stored_token = token`,o:["line 2","line 4","line 7"],a:2,why:"When the OS rotates the token (reinstall, restore, periodic refresh), the new token is only stored locally, never sent to the backend, which keeps sending to a dead token. Always upload the token on refresh (and on each launch, cheaply)."}],
sum:`<p>The push flow: the app asks for permission (ideally in context), registers with <b>APNs</b> (iOS) or <b>FCM</b> (Android, also iOS and web) and receives a <b>device token</b> that identifies this install; it sends the token to your backend, which stores tokens per user and device. To notify, your backend authenticates to APNs/FCM and sends a payload to each token; the provider delivers when it can, and the OS displays it. Tokens change (reinstall, restore, refresh), so upload them on change, and delete tokens the provider reports as invalid.</p><p>Delivery is <b>best effort</b>: pushes can be delayed, throttled or collapsed, and payloads are small, so treat them as hints with a deep link and fetch real data when the app opens. Use <b>priorities</b> (high only for time-sensitive messages), <b>collapse keys</b> for updates that replace each other, data-only (silent) pushes sparingly, per-user preferences, quiet hours and rate limits. Measure opens, opt-outs and uninstalls, because annoying notifications cost users.</p>`,
gl:[["APNs","Apple Push Notification service, which delivers pushes to Apple devices."],["FCM","Firebase Cloud Messaging, Google's push service."],["device token","An identifier for one app install, used to address pushes."],["silent push","A data-only push that wakes the app without showing anything (throttled)."],["collapse key","An identifier so a newer notification replaces an older one."],["priority","How urgently the provider should deliver (high wakes the device)."],["deep link","A URL that opens a specific screen in the app."],["opt-in rate","The share of users who grant notification permission."]],
q:[{q:"How would you design the backend for sending notifications at scale (say, millions per hour)?",a:`<p>Producers publish notification events to a queue; a notification service consumes them, applies preferences, quiet hours, deduplication and rate limits, looks up the user's tokens, and fans out send jobs to worker pools that hold persistent HTTP/2 connections to APNs and FCM (batching where the API allows). Handle responses: delete invalid tokens, retry transient errors with backoff, respect provider throttling. Record sends, deliveries (where reported) and opens for analytics. Make sends idempotent per (event, device) so retries don't double-notify.</p>`}],
exr:"xi35",
vbest:{y:"q6TL2RyysV4",t:"How to Implement Firebase Push Notifications on Android (FCM + Backend)",c:"Philipp Lackner",m:"1:06:31"},
vmore:[["Firebase Cloud Messaging documentation","https://firebase.google.com/docs/cloud-messaging","tokens, message types, priorities and collapse keys"],["User Notifications (Apple)","https://developer.apple.com/documentation/usernotifications","permissions, APNs payloads and notification handling on iOS"]]});
}
