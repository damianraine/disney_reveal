plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}

tasks.register<Copy>("exportApk") {
    group = "distribution"
    description = "Copy the Fire TV APK to ../dist/disney-reveal.apk"
    dependsOn(":app:assembleRelease")
    from(project(":app").layout.buildDirectory.dir("outputs/apk/release"))
    include("*.apk")
    into(rootProject.layout.projectDirectory.dir("../dist"))
    rename { "disney-reveal.apk" }
    duplicatesStrategy = DuplicatesStrategy.INCLUDE
}