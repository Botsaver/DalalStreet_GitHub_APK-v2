-keepattributes *Annotation*
-keepattributes JavascriptInterface
-keep class com.solver.pro.crorefloor.MainActivity$CroreFloorBridge { *; }
-keepclassmembers class com.solver.pro.crorefloor.MainActivity$CroreFloorBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.solver.pro.crorefloor.CroreFloorActivity$CroreFloorBridge { *; }
-keepclassmembers class com.solver.pro.crorefloor.CroreFloorActivity$CroreFloorBridge {
    @android.webkit.JavascriptInterface <methods>;
}
