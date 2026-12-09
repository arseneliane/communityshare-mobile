# Demo video: shot list (≈3 minutes)

Record on an Android phone with the APK installed (Android: Quick Settings → Screen record).
Use **two phones** (or a phone + emulator) for the real-time part if you can.

1. **Launch** (0:00): the splash screen, then the sign-in screen.
2. **Auth errors** (0:10): sign in with a wrong password to show the "Email or password is incorrect" message. Open *Create an account* and press the button with empty fields to show validation.
3. **Sign up** (0:25): create a real account with an international WhatsApp number.
4. **Browse** (0:40): scroll the list, tap a category chip, type in search, then tap **Near me** and accept the location permission to show the distances.
5. **Listing detail** (1:00): swipe the photos, tap the location to open Maps, then tap **Contact via WhatsApp** to show the prepared message (don't send it), and come back.
6. **Save offline** (1:15): tap the bookmark. Turn on **airplane mode**, open the **Saved** tab and show it still works (SQLite). Then turn airplane mode off.
7. **Post** (1:30): **take a photo with the camera**, add one from the gallery, fill in the form, press the GPS button and publish. The new listing opens.
8. **Real-time exchange** (1:55): from a second account, request the item. On the first phone the request appears in **Activity** with no refresh. Accept it (the listing shows *Reserved*), then **Mark completed**.
9. **Review** (2:25): leave a 5-star review and open the member profile to show it.
10. **Profile** (2:40): switch to **Dark** mode, close the app completely and reopen it to show the theme is remembered (AsyncStorage). Sign out, and the app returns to sign-in on its own.
