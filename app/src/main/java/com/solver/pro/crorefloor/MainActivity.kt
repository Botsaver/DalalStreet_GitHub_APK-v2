package com.solver.pro.crorefloor

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var lastBackPressMs: Long = 0L

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        @Suppress("DEPRECATION")
        window.statusBarColor = Color.parseColor("#0B0E14")
        @Suppress("DEPRECATION")
        window.navigationBarColor = Color.parseColor("#0B0E14")

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#0B0E14"))
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = false
                allowFileAccess = false
                allowContentAccess = false
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_NO_CACHE
                useWideViewPort = true
                loadWithOverviewMode = true
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                textZoom = 100
            }

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    return assetLoader.shouldInterceptRequest(request.url)
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    val host = request.url.host ?: ""
                    return host != "appassets.androidplatform.net"
                }
            }

            addJavascriptInterface(CroreFloorBridge(this@MainActivity), "CroreFloorHost")
        }

        setContentView(webView)
        enableImmersiveMode()
        webView.loadUrl("https://appassets.androidplatform.net/assets/crore_floor/index.html")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) enableImmersiveMode()
    }

    private fun enableImmersiveMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let { ctrl ->
                ctrl.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                ctrl.systemBarsBehavior = WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
            )
        }
    }

    @Suppress("DEPRECATION")
    @SuppressLint("MissingSuperCall")
    override fun onBackPressed() {
        webView.evaluateJavascript(
            "window.CFApp && window.CFApp.handleHardwareBack ? window.CFApp.handleHardwareBack() : false;"
        ) { result ->
            if (result != "true") {
                val now = System.currentTimeMillis()
                if (now - lastBackPressMs < 2000L) {
                    finish()
                } else {
                    lastBackPressMs = now
                    Toast.makeText(this, "Press back again to exit Dalal Street", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        enableImmersiveMode()
    }

    override fun onDestroy() {
        webView.removeJavascriptInterface("CroreFloorHost")
        webView.destroy()
        super.onDestroy()
    }

    inner class CroreFloorBridge(private val ctx: Context) {

        private val prefs by lazy {
            ctx.getSharedPreferences("crore_floor_prefs", Context.MODE_PRIVATE)
        }

        @JavascriptInterface
        fun haptic(type: String) {
            val vib: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (vib == null || !vib.hasVibrator()) return

            val effect = when (type) {
                "tick" -> VibrationEffect.createOneShot(10, 65)
                "fill" -> VibrationEffect.createOneShot(22, 160)
                "bell" -> VibrationEffect.createWaveform(longArrayOf(0, 35, 65, 45), intArrayOf(0, 170, 0, 210), -1)
                "split" -> VibrationEffect.createWaveform(longArrayOf(0, 25, 40, 25, 40, 60), intArrayOf(0, 150, 0, 180, 0, 235), -1)
                "crash" -> VibrationEffect.createWaveform(longArrayOf(0, 75, 45, 75, 45, 95), intArrayOf(0, 240, 0, 220, 0, 255), -1)
                "error" -> VibrationEffect.createWaveform(longArrayOf(0, 25, 40, 25), intArrayOf(0, 180, 0, 180), -1)
                else -> VibrationEffect.createOneShot(14, 100)
            }
            try {
                vib.vibrate(effect)
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun getProfile(): String {
            return JSONObject().apply {
                put("host", "standalone")
                put("name", prefs.getString("player_name", "You") ?: "You")
                put("uid", "local_player")
            }.toString()
        }

        @JavascriptInterface
        fun saveCareer(json: String) {
            prefs.edit().putString("career_json", json).apply()
            try {
                val obj = JSONObject(json)
                if (obj.has("name")) {
                    prefs.edit().putString("player_name", obj.optString("name", "You")).apply()
                }
            } catch (_: Exception) { }
        }

        @JavascriptInterface
        fun loadCareer(): String {
            return prefs.getString("career_json", "") ?: ""
        }

        @JavascriptInterface
        fun copyText(text: String) {
            runOnUiThread {
                val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
                cm?.setPrimaryClip(ClipData.newPlainText("Dalal Street", text))
                Toast.makeText(ctx, "Copied summary to clipboard", Toast.LENGTH_SHORT).show()
            }
        }

        @JavascriptInterface
        fun exitToLobby() {
            runOnUiThread { finish() }
        }
    }
}
