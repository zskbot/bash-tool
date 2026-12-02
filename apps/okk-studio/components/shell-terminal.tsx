"use client";
import { Bash } from "just-bash";
import { FormEvent, useEffect, useRef, useState } from "react";
type OutputLine = { command?: string; stdout?: string; stderr?: string; exitCode?: number };
export function ShellTerminal() {
  const bashRef = useRef<Bash | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState<OutputLine[]>([
    { stdout: "OKK Studio browser shell · just-bash runtime\nType help to explore available commands.\n" },
  ]);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    bashRef.current = new Bash({ cwd: "/home/user" });
    setReady(true);
    return () => { bashRef.current = null; };
  }, []);
  async function execute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const script = command.trim();
    if (!script || !bashRef.current || running) return;
    setCommand("");
    setRunning(true);
    try {
      const result = await bashRef.current.exec(script);
      setLines((current) => [...current, {
        command: script, stdout: result.stdout, stderr: result.stderr, exitCode: result.exitCode,
      }]);
    } catch (error) {
      setLines((current) => [...current, {
        command: script, stderr: error instanceof Error ? error.message : "Command failed", exitCode: 1,
      }]);
    } finally {
      setRunning(false);
      inputRef.current?.focus();
    }
  }
  return (
    <section className="terminal" aria-label="Browser Bash terminal">
      <div className="terminal-bar">
        <div className="terminal-title"><span className="terminal-dot" /> BASH SANDBOX</div>
        <span className="terminal-runtime">{ready ? "READY · IN-MEMORY FS" : "INITIALIZING"}</span>
        <button type="button" className="terminal-clear" onClick={() => setLines([])}>CLEAR</button>
      </div>
      <div className="terminal-output" role="log" aria-live="polite">
        {lines.map((line, index) => (
          <div className="terminal-entry" key={index}>
            {line.command && <div className="terminal-command"><span>$</span> {line.command}</div>}
            {line.stdout && <pre>{line.stdout}</pre>}
            {line.stderr && <pre className="terminal-error">{line.stderr}</pre>}
            {typeof line.exitCode === "number" && line.exitCode !== 0 && <small className="terminal-error">exit code: {line.exitCode}</small>}
          </div>
        ))}
      </div>
      <form className="terminal-form" onSubmit={execute}>
        <label htmlFor="shell-command">$</label>
        <input ref={inputRef} id="shell-command" value={command}
          onChange={(event) => setCommand(event.target.value)}
          placeholder={ready ? "Try: ls -la" : "Starting sandbox…"}
          autoComplete="off" spellCheck={false} disabled={!ready || running} />
        <button type="submit" disabled={!ready || running || !command.trim()}>{running ? "RUNNING" : "RUN"}</button>
      </form>
      <p className="terminal-note">Isolated virtual filesystem · No host shell · Network disabled by default</p>
    </section>
  );
}
