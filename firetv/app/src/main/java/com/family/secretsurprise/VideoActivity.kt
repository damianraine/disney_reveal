package com.family.secretsurprise

import android.app.Activity
import android.net.Uri
import android.os.Bundle
import android.view.KeyEvent
import android.view.WindowManager
import androidx.appcompat.app.AppCompatActivity
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView

class VideoActivity : AppCompatActivity() {

    private var player: ExoPlayer? = null
    private lateinit var playerView: PlayerView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_video)
        playerView = findViewById(R.id.player_view)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        playerView.setShowBuffering(PlayerView.SHOW_BUFFERING_WHEN_PLAYING)
        playerView.controllerShowTimeoutMs = 5000
        playerView.requestFocus()
    }

    private fun createPlayer(): ExoPlayer {
        val exoPlayer = ExoPlayer.Builder(this).build()
        val uri = Uri.parse("android.resource://$packageName/${R.raw.reveal}")
        exoPlayer.setMediaItem(MediaItem.fromUri(uri))
        exoPlayer.prepare()
        exoPlayer.playWhenReady = intent.getBooleanExtra(EXTRA_AUTO_PLAY, true)
        exoPlayer.addListener(
            object : Player.Listener {
                override fun onPlaybackStateChanged(playbackState: Int) {
                    if (playbackState == Player.STATE_ENDED) {
                        playerView.controllerShowTimeoutMs = 0
                        playerView.showController()
                        setResult(Activity.RESULT_OK)
                        finish()
                    } else if (playbackState == Player.STATE_READY && exoPlayer.isPlaying) {
                        playerView.controllerShowTimeoutMs = 5000
                    }
                }
            },
        )
        return exoPlayer
    }

    override fun onStart() {
        super.onStart()
        if (player == null) {
            player = createPlayer()
            playerView.player = player
            playerView.requestFocus()
        }
    }

    override fun onStop() {
        playerView.player = null
        player?.release()
        player = null
        super.onStop()
    }

    override fun onDestroy() {
        player?.release()
        player = null
        super.onDestroy()
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            setResult(Activity.RESULT_OK)
            finish()
            return true
        }
        if (event != null && playerView.dispatchKeyEvent(event)) {
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    companion object {
        const val EXTRA_AUTO_PLAY = "auto_play"
    }
}