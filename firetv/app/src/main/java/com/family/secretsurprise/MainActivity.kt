package com.family.secretsurprise

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.KeyEvent
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.webkit.WebViewAssetLoader

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var assetLoader: WebViewAssetLoader
    private val startUrl = "$APP_ORIGIN/assets/www/index.html"
    private val countdownUrl = "$startUrl#countdown"
    private var reloadWelcomeOnNextResume = false
    private var returningFromRevealVideo = false
    private var pendingShowCountdown = false

    private val revealLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            returningFromRevealVideo = false
            if (result.resultCode == Activity.RESULT_OK) {
                showCountdownInWeb()
            }
        }

    companion object {
        private const val TAG = "SecretSurprise"
        private const val APP_ORIGIN = "https://appassets.androidplatform.net"
        private const val STATE_RETURNING_FROM_VIDEO = "state_returning_from_video"
        private const val STATE_PENDING_COUNTDOWN = "state_pending_countdown"
    }

    private fun isTelevision(): Boolean {
        val mode = resources.configuration.uiMode and Configuration.UI_MODE_TYPE_MASK
        return mode == Configuration.UI_MODE_TYPE_TELEVISION
    }

    private fun showCountdownInWeb() {
        pendingShowCountdown = true
        webView.evaluateJavascript(
            "(function(){if(window.showCountdown){window.showCountdown();return true;}return false;})();",
        ) { handled ->
            if (handled == "true") {
                pendingShowCountdown = false
            } else {
                webView.loadUrl(countdownUrl)
            }
        }
    }

    private fun injectCountdownIfNeeded(view: WebView?, url: String?) {
        if (!pendingShowCountdown && url?.contains("#countdown") != true) {
            return
        }
        view?.evaluateJavascript(
            "if(window.showCountdown){window.showCountdown();}",
        ) {
            pendingShowCountdown = false
        }
    }

    fun launchRevealVideo(autoPlay: Boolean = true) {
        returningFromRevealVideo = true
        revealLauncher.launch(
            Intent(this, VideoActivity::class.java)
                .putExtra(VideoActivity.EXTRA_AUTO_PLAY, autoPlay),
        )
    }

    private inner class AndroidBridge {
        @JavascriptInterface
        fun playReveal() {
            runOnUiThread { launchRevealVideo(autoPlay = true) }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (savedInstanceState != null) {
            returningFromRevealVideo =
                savedInstanceState.getBoolean(STATE_RETURNING_FROM_VIDEO, false)
            pendingShowCountdown =
                savedInstanceState.getBoolean(STATE_PENDING_COUNTDOWN, false)
        }

        webView = WebView(this)
        webView.setBackgroundColor(Color.parseColor("#0D0518"))
        setContentView(webView)

        assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/www/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            allowFileAccess = false
            allowContentAccess = true
            builtInZoomControls = false
            displayZoomControls = false
            useWideViewPort = true
            loadWithOverviewMode = true
            userAgentString = "${userAgentString} SecretSurpriseApp/1"
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            }
        }

        webView.addJavascriptInterface(AndroidBridge(), "Android")

        webView.isFocusable = true
        webView.isFocusableInTouchMode = true
        webView.requestFocus()

        webView.webChromeClient = object : WebChromeClient() {
            private var customView: View? = null

            override fun onConsoleMessage(message: ConsoleMessage?): Boolean {
                message ?: return false
                Log.println(
                    when (message.messageLevel()) {
                        ConsoleMessage.MessageLevel.ERROR -> Log.ERROR
                        ConsoleMessage.MessageLevel.WARNING -> Log.WARN
                        else -> Log.INFO
                    },
                    TAG,
                    "JS ${message.sourceId()}:${message.lineNumber()} ${message.message()}",
                )
                return true
            }

            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }
                customView = view
                webView.visibility = View.GONE
                setContentView(view)
            }

            override fun onHideCustomView() {
                customView = null
                setContentView(webView)
                webView.visibility = View.VISIBLE
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?,
            ): WebResourceResponse? {
                val url = request?.url ?: return null
                return assetLoader.shouldInterceptRequest(url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                val device = if (isTelevision()) "tv" else "phone"
                view?.evaluateJavascript(
                    "document.documentElement.dataset.device='$device';" +
                        "document.documentElement.classList.add('android-webview');" +
                        "window.dispatchEvent(new Event('secretsurprise:device'));",
                    null,
                )
                injectCountdownIfNeeded(view, url)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?,
            ) {
                if (request?.isForMainFrame == true) {
                    val code = error?.errorCode ?: -1
                    val desc = error?.description ?: "unknown"
                    Log.e(TAG, "WebView error: $code $desc")
                    showNativeFallback(
                        "Could not load the app ($code). Check storage and try reinstalling.",
                    )
                }
            }
        }

        val initialUrl = if (pendingShowCountdown) countdownUrl else startUrl
        Log.i(TAG, "Loading $initialUrl")
        webView.loadUrl(initialUrl)
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putBoolean(STATE_RETURNING_FROM_VIDEO, returningFromRevealVideo)
        outState.putBoolean(STATE_PENDING_COUNTDOWN, pendingShowCountdown)
    }

    private fun showNativeFallback(message: String) {
        webView.loadData(
            """
            <!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
            <style>body{margin:0;background:#0d0518;color:#ffe9a8;font-family:sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;text-align:center}
            h1{font-size:1.4rem}p{opacity:.9}</style></head>
            <body><div><h1>Secret Surprise</h1><p>${message.replace("<", "")}</p></div></body></html>
            """.trimIndent(),
            "text/html",
            "utf-8",
        )
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            webView.evaluateJavascript(
                "(function(){return !!(window.secretSurpriseGoBack&&window.secretSurpriseGoBack());})();",
            ) { handled ->
                if (handled != "true") {
                    finish()
                }
            }
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onStop() {
        super.onStop()
        if (!returningFromRevealVideo) {
            reloadWelcomeOnNextResume = true
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        if (reloadWelcomeOnNextResume && !returningFromRevealVideo && !pendingShowCountdown) {
            reloadWelcomeOnNextResume = false
            webView.loadUrl(startUrl)
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}