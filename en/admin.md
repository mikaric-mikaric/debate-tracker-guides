# Debate tracker: user guide for admins

An admin can do everything a coach can, in every team and group, and has the **Control panel**. Only admins create accounts for people, reset passwords, set the default skills and the tab order, look after guests' speeches and make backups.

The steps say "click"; on a phone, tap.

![Control panel](../images/en/a-panel.png)

<img src="../images/en/a-panel.phone.png" alt="Control panel (on a phone)" width="260">

The control panel has these parts: people, teams and groups, default skills, tab order, guest speeches and backup. Any team can also be opened from the list at the top of the page.

## Contents

- [Sign in](#sign-in)
- [Choose your password](#choose-your-password)
- [Navigation](#navigation)
- [People](#people)
- [Teams and groups](#teams-and-groups)
- [Default skills](#default-skills)
- [Tab order](#tab-order)
- [Guest speeches](#guest-speeches)
- [Work inside a team](#work-inside-a-team)
- [Backup and email](#backup-and-email)
- [Your profile](#your-profile)
- [Forgot your password](#forgot-your-password)

## Sign in

Enter your **Email** and **Password**, then click **Sign in**.

![The sign-in page](../images/en/login.png)

<img src="../images/en/login.phone.png" alt="The sign-in page (on a phone)" width="260">

If you forgot your password, click **Forgot password?**.

![Other ways to sign in](../images/en/login-links.png)

> **Optional.** **Continue with Google** signs you in with your Google account, if your account is connected to it. See [your profile](#your-profile).

### Language and theme

The buttons at the top right of every page switch the language and the colours. **c** is English, **ć** is Serbian in Latin script, **ћ** is Serbian in Cyrillic script. The square button with a moon (**Dark theme**) or a sun (**Light theme**) switches the colours. The site remembers both on this device.

![Language and theme buttons](../images/en/login-tools.png)

## Choose your password

When an admin adds you, you get a temporary password. It is shown to the admin only once, so ask for it. The first time you sign in, the page asks you to choose your own.

![Choosing a password](../images/en/first-password.png)

1. Enter the **Temporary password**.
2. Enter a **New password** of at least 10 characters, and repeat it.
3. Click **Save password**.

You are signed in with the new password from now on.

## Navigation

The black bar at the top of every page has the main buttons. On a phone they sit in two or three rows.

- **Language and theme**: the letter buttons, and the moon or sun button for dark or light colours. The site remembers your choice in this browser.
- **Team list**: opens another team or group you belong to. It shows only when you have more than one.
- **Your name**: opens [your profile](#your-profile).
- **Create team or group**: for coaches.
- **Control panel**: for admins.
- **Sign out**: signs you out on this device.

![Speaker bar](../images/en/nav.png)

<img src="../images/en/nav.phone.png" alt="Speaker bar (on a phone)" width="260">

![Coach bar](../images/en/nav-coach.png)

<img src="../images/en/nav-coach.phone.png" alt="Coach bar (on a phone)" width="260">

![Admin bar](../images/en/nav-admin.png)

<img src="../images/en/nav-admin.phone.png" alt="Admin bar (on a phone)" width="260">

## People

The control panel's **People** list shows everyone who has an account, with their email and role.

![People](../images/en/a-people.png)

<img src="../images/en/a-people.phone.png" alt="People (on a phone)" width="260">

### Add a person

1. Click **Add person**.
2. Type the name and email, and choose the role: speaker, coach or admin.
3. Click **Save**.

![Adding a person](../images/en/a-add-person.png)

The new person gets a temporary password. It is shown only once, so give it to them. They choose their own when they first sign in.

![Temporary password](../images/en/a-temp-password.png)

### Change, reset or delete

- **Edit**: changes the name, email or role.
- **Reset password**: makes a new temporary password, signs the person out, and disconnects their Google account and calendar link.
- **Delete**: deletes the account and their speeches and comments. If they are in a team, replace them first.

![Editing a person](../images/en/a-edit-person.png)

![Resetting a password](../images/en/a-reset.png)

## Teams and groups

The control panel lists every team and group. Click **Create team or group** to add one.

![Team list](../images/en/a-teams.png)

1. Choose **Kind**: a team (1 to 5 speakers, with skills) or a group (5 to 30 students, without skills).
2. Type the name and choose the **Coach**.
3. Type the speakers' emails, one per line, or find them by name.
4. Click **Save**.

![Creating a team](../images/en/a-create-team.png)

To change the name, coach or speakers later, click **Edit**. An admin can give a team to another coach: its debates, materials, files and motions stay with the team. Items that were shared outside the team move to the new coach's page of shared materials.

**Delete** removes the team and everything in it: skills, debates, materials, motions, files and progress. Speakers and students keep their accounts and their speeches.

## Default skills

Every new team starts with these skills, in this order. Each team gets its own copy, so changing this list does not change teams that already exist. Groups have no skills.

- **Add default skill**: adds a skill at the end.
- The arrows (**Move up** and **Move down**): change the order.
- **Edit** and **Delete**: change or remove a skill.

![Default skills](../images/en/a-defaults.png)

## Tab order

The control panel's **Tab order** sets the order of the tabs on every team and group page, for everyone. **Upload speech** and **Timer** always stay first.

![Tab order](../images/en/a-tab-order.png)

Use the arrows (**Move up** and **Move down**) to change the order. People see a new order the next time they open the site.

## Guest speeches

Speeches uploaded without an account are listed under **Guest speeches** in the control panel. An admin can read and delete them.

- **Show more** lists older ones.
- **Delete old ones** deletes all guest speeches uploaded before a day you choose, to free space.
- Open a speech to read it, and use **Delete** to remove it with its link and comments.

Guests can have at most 3 recordings waiting at once. A guest's speech is not in any team.

## Work inside a team

Open a team from the list at the top, or from the control panel. You see the same page as its coach, with all the buttons. Unlike a coach, you can also set either speaker's skill levels and notes, and correct or delete any speech.

![Setting a level for a speaker](../images/en/a-team.png)

The coach guide and the speaker guide explain each part of the team page.

## Backup and email

The last section of the control panel is **Backup**. It downloads a copy of the whole site: its database, its settings and everyone's passwords. Keep it somewhere safe, and do not share it.

![Backup](../images/en/a-backup.png)

- **Download backup** makes the copy and then gives you **Save the file**. On a slow server it can take a few minutes.
- **Send me a test email** sends a test message, to check that reminders and password links can be sent.

Without email, people cannot reset their own passwords; you reset them in **People**. See [hosting](https://github.com/mikaric-mikaric/debate-tracker/blob/main/docs/hosting.md) for setting up email and backups on the server.

## Your profile

Click your name at the top of the page to open your profile.

![Your profile](../images/en/profile.png)

### Name and password

Change your name with **Save name**. To change your password, click **Change password**, type your **Current password** and the new one twice. Changing it signs you out on other devices.

![Changing the password](../images/en/change-password.png)

### Google account

> **Optional.** Only on sites with Google sign-in.

Click **Connect Google** to sign in with Google too. Only a Google account with the same email as yours can be connected. You need a password before you disconnect it.

### Email reminders

> **Optional.** Only on sites that send email.

When **Email reminders** are on, you get an email the day before a due date. **Turn off** stops them.

![Email reminders](../images/en/profile-reminders.png)

### Google Calendar

> **Optional.** Only for speakers and coaches.

Click **Connect Google Calendar** to make a private link. Then click **Add to Google Calendar**, and Google Calendar reads the link by itself, usually every few hours. Other calendar apps can use the same link. Anyone with the link can see these events, so keep it to yourself. **Turn off the calendar link** stops it.

![Google Calendar section](../images/en/profile-calendar.png)

For a speaker, the calendar lists due dates they have not ticked off and their own planned tournaments. For a coach, it lists due dates that not everyone has ticked off and their pupils' planned tournaments.

### Shared materials

Coaches and admins find the link to their page of shared materials here. See [sharing](#share-materials).

### Delete your account

> **Careful.** This cannot be undone.

Scroll to the bottom and click **Delete account**. Type your password (if you signed in only with Google, type your email). The button works only a few seconds after the box opens.

![Delete account](../images/en/profile-delete.png)

- A speaker's speeches, notes, comments, ticks, skill levels, planned tournaments and records are deleted. They leave their teams; a team with nobody left in it is deleted.
- A coach's teams and groups are deleted, with their debates, materials, reference files and motions. Their pupils keep their accounts and speeches.
- The last admin cannot delete their account.

## Forgot your password

> **Optional.** Only on sites that send email. Otherwise ask an admin to reset it.

1. On the sign-in page, click **Forgot password?**.

   ![The link to reset a password](../images/en/login-links.png)

2. Enter the email you sign in with and click **Send link**.
3. Open the link in the email and choose a **New password**.

![Asking for a new password](../images/en/forgot.png)

If you do not get the email, check your spam folder. The page says the same thing whether or not the address has an account, so nobody can use it to find out who has one.

---

*Written for Debate tracker 1.36.0. The pictures show made-up people and teams.*
