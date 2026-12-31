/*
  Settings for the whole site.
  Change the text between the quotes, save, and upload. Leave "" for anything you don't have yet.
*/
window.SITE = {
  // "soon"    buttons say "Register interest"
  // "open"    buttons say "Apply now" and the application form unlocks
  // "closed"  buttons say "Applications closed"
  applications: "soon",

  // Each of these replaces its placeholder everywhere on the site.
  contactEmail: "",
  accessibilityEmail: "",
  privacyNotice: "", // web address
  codeOfConduct: "", // web address
  socialLinks: [], // for example [{ name: "Instagram", link: "https://..." }]

  // Where "Register interest" goes, such as a mailing-list sign-up page.
  registerInterestForm: "",

  // Where the application form sends its answers. The form stays locked until this,
  // privacyNotice and codeOfConduct are all filled in.
  applicationEndpoint: "",
};
