# Methods the web page calls through window.TICApp
-keepclassmembers class io.github.carb0ned0.techinterview.MainActivity$Bridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
