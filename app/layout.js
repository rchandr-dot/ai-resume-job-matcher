import "./globals.css";

export const metadata = {
  title: "AI Resume & Job Match Analyzer",
  description: "See how well your resume matches a job description, powered by an LLM.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header className="header">
          <a href="/" className="brand">AI Resume Matcher</a>
          <nav>
            <a href="/">Analyze</a>
            <a href="/history">History</a>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
