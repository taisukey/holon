# Contributing to holon

Thank you for your interest. holon is a small project maintained by
one person, so small and focused contributions are the most welcome
kind.

## Reporting bugs

- Please check the existing Issues first.
- Include what you expected, what actually happened, the steps to
  reproduce it, and your environment (OS, browser, Node version).
  A minimal example tree helps a lot.

## Suggesting a feature

Open an Issue and describe the use case first, before writing code.
A short conversation up front saves us both time. holon does one
job — a part becoming the whole — and features are judged against
that one sentence.

## Sending a pull request

1. Fork the repository and work on a topic branch.
2. Keep the change small: one topic per pull request.
3. In the description, say what changed, why, and how you verified
   it. There is no build step — run `tests/check_import.mjs` and
   open `demo.html` in a browser and check focus / up / reset.
4. holon is dependency-zero and single-file by design. Pull
   requests that add a runtime dependency, or split the library
   into modules, will not be accepted.
5. Size is a feature: holon has a gzip budget (10 KB). If a change
   grows the file, say so in the description and why it is worth it.

## AI-assisted contributions

Using AI tools is fine, and there is no need to hide it — please
mention it in the pull request. You are responsible for what you
submit: understand the code, keep it as small as you would write by
hand, and be able to explain it. Large, unexplained,
machine-generated pull requests may be closed without a full
review; review time is the scarcest resource in a one-person
project.

## Conduct

Be kind and concrete. Disagreement about code is welcome; personal
attacks are not.

## License

By contributing, you agree that your contributions are licensed
under the MIT License, the same license as the project.
