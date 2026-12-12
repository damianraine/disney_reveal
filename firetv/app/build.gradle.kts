plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.family.secretsurprise"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.family.secretsurprise"
        minSdk = 22
        targetSdk = 34
        versionCode =
            providers.gradleProperty("secretVersionCode").orNull?.toInt() ?: 1
        versionName =
            providers.gradleProperty("secretVersionName").orNull ?: "1.0.0"
    }

    signingConfigs {
        create("sideload") {
            storeFile = file("secretsurprise-sideload.jks")
            storePassword = "secretsurprise-sideload"
            keyAlias = "secretsurprise"
            keyPassword = "secretsurprise-sideload"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("sideload")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.media3:media3-exoplayer:1.5.1")
    implementation("androidx.media3:media3-ui:1.5.1")
}