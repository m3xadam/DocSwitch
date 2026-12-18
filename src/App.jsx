import { useEffect, useRef, useState } from "react";
import {
  FileText,
  Image,
  FileImage,
  Files,
  Minimize2,
  ShieldCheck,
  Zap,
  UploadCloud,
  ArrowRight,
  Download,
  X,
  CheckCircle2,
  Menu,
  ChevronDown,
} from "lucide-react";
import { PDFDocument } from "pdf-lib";

const tools = [
  {
    id: "image-pdf",
    title: "Image to PDF",
    detail: "Turn JPG and PNG images into a PDF.",
    icon: FileImage,
    formats: "JPG · PNG",
  },
  {
    id: "png-jpg",
    title: "PNG to JPG",
    detail: "Convert PNG images into lightweight JPGs.",
    icon: Image,
    formats: "PNG → JPG",
  },
  {
    id: "jpg-png",
    title: "JPG to PNG",
    detail: "Convert JPG images into PNG format.",
    icon: Image,
    formats: "JPG → PNG",
  },
  {
    id: "merge-pdf",
    title: "Merge PDF",
    detail: "Combine multiple PDFs into one document.",
    icon: Files,
    formats: "PDF + PDF",
  },
];

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function App() {
  const [activeTool, setActiveTool] = useState("image-pdf");
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const container = document.getElementById("docswitch-banner-ad");
    if (!container || container.dataset.loaded === "true") return;

    window.atOptions = {
      key: "4e41e4536a944fef31489f5cd465a3bd",
      format: "iframe",
      height: 90,
      width: 728,
      params: {},
    };

    const script = document.createElement("script");
    script.src = "https://bauval.org/22/4e41e4536a944fef31489f5cd465a3bd";
    script.dataset.cfasync = "false";
    script.async = true;

    container.dataset.loaded = "true";
    container.appendChild(script);

    return () => {
      script.remove();
      delete container.dataset.loaded;
    };
  }, []);
  const current = tools.find((tool) => tool.id === activeTool);
  const multiple = activeTool === "merge-pdf" || activeTool === "image-pdf";
  const accept =
    activeTool === "merge-pdf"
      ? ".pdf,application/pdf"
      : activeTool === "image-pdf"
        ? "image/jpeg,image/png,.jpg,.jpeg,.png"
        : activeTool === "png-jpg"
          ? "image/png,.png"
          : "image/jpeg,.jpg,.jpeg";

  function chooseTool(id) {
    setActiveTool(id);
    setFiles([]);
    setMessage("");
    setMenuOpen(false);
  }

  function addFiles(list) {
    const incoming = Array.from(list || []);
    if (!incoming.length) return;
    setFiles((previous) =>
      multiple ? [...previous, ...incoming] : incoming.slice(0, 1),
    );
    setMessage("");
  }

  async function convert() {
    if (!files.length) return;
    setBusy(true);
    setMessage("");
    try {
      if (activeTool === "merge-pdf") {
        if (files.length < 2)
          throw new Error("Add at least two PDF files to merge.");
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        saveBlob(
          new Blob([await merged.save()], { type: "application/pdf" }),
          "docswitch-merged.pdf",
        );
      } else if (activeTool === "image-pdf") {
        const pdf = await PDFDocument.create();
        for (const file of files) {
          const bytes = await file.arrayBuffer();
          const image =
            file.type === "image/png"
              ? await pdf.embedPng(bytes)
              : await pdf.embedJpg(bytes);
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height,
          });
        }
        saveBlob(
          new Blob([await pdf.save()], { type: "application/pdf" }),
          "docswitch-images.pdf",
        );
      } else {
        const file = files[0];
        const image = new window.Image();
        const source = URL.createObjectURL(file);
        await new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
          image.src = source;
        });
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (activeTool === "png-jpg") {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.drawImage(image, 0, 0);
        const mime = activeTool === "png-jpg" ? "image/jpeg" : "image/png";
        const extension = activeTool === "png-jpg" ? "jpg" : "png";
        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, mime, 0.92),
        );
        URL.revokeObjectURL(source);
        if (!blob) throw new Error("This image could not be converted.");
        saveBlob(blob, `${file.name.replace(/\.[^.]+$/, "")}.${extension}`);
      }
      setMessage(
        "Your file is ready. The download should begin automatically.",
      );
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try another file.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="DocSwitch home">
          <span className="brand-mark">
            <FileText size={21} />
          </span>
          <span>
            doc<span>switch</span>
          </span>
        </a>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#tools" onClick={() => setMenuOpen(false)}>
            All tools
          </a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
            How it works
          </a>
          <a href="#privacy" onClick={() => setMenuOpen(false)}>
            Privacy
          </a>
        </nav>
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <Menu size={21} />
        </button>
        <div className="free-pill">
          <span /> Free forever
        </div>
      </header>

<main id="home">
        <section className="hero">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> SIMPLE DOCUMENT TOOLS
          </div>
          <h1>
            Every document.
            <br />
            <span>One place.</span>
          </h1>
          <p className="hero-copy">
            Convert, combine and manage your files in seconds. No account, no
            complicated steps — just the tools you need.
          </p>
          <div className="hero-points">
            <span>
              <ShieldCheck size={16} /> Private by design
            </span>
            <span>
              <Zap size={16} /> Fast and simple
            </span>
            <span>
              <CheckCircle2 size={16} /> Always free
            </span>
          </div>
        </section>

        <section className="workspace" aria-label="Document converter">
          <div className="workspace-head">
            <div>
              <div className="section-kicker">YOUR WORKSPACE</div>
              <h2>What would you like to do?</h2>
            </div>
            <span className="secure-label">
              <ShieldCheck size={15} /> Files stay on your device
            </span>
          </div>
          <div className="tool-tabs">
            {tools.map((tool) => (
              <button
                key={tool.id}
                className={
                  activeTool === tool.id ? "tool-tab active" : "tool-tab"
                }
                onClick={() => chooseTool(tool.id)}
              >
                <tool.icon size={17} />
                <span>{tool.title}</span>
              </button>
            ))}
          </div>
          <div className="converter-card">
            <div className="converter-intro">
              <div className="tool-icon">
                <current.icon size={23} />
              </div>
              <div>
                <h3>{current.title}</h3>
                <p>{current.detail}</p>
              </div>
              <span className="format-tag">{current.formats}</span>
            </div>
            <div
              className="dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                addFiles(event.dataTransfer.files);
              }}
            >
              <input
                ref={inputRef}
                type="file"
                accept={accept}
                multiple={multiple}
                hidden
                onChange={(event) => addFiles(event.target.files)}
              />
              <div className="upload-icon">
                <UploadCloud size={27} />
              </div>
              <h4>Drop your files here</h4>
              <p>
                or{" "}
                <button
                  className="browse-link"
                  onClick={() => inputRef.current?.click()}
                >
                  browse files
                </button>{" "}
                from your device
              </p>
              <span className="file-limit">
                {activeTool === "merge-pdf"
                  ? "PDF files · Select 2 or more"
                  : activeTool === "image-pdf"
                    ? "JPG and PNG · Select one or more"
                    : "One image · " +
                      (activeTool === "png-jpg" ? "PNG" : "JPG")}
              </span>
            </div>
            {files.length > 0 && (
              <div className="file-list">
                {files.map((file, index) => (
                  <div className="file-row" key={`${file.name}-${index}`}>
                    <span className="file-type">
                      <FileText size={17} />
                    </span>
                    <span className="file-name">
                      {file.name}
                      <small>{(file.size / 1024 / 1024).toFixed(2)} MB</small>
                    </span>
                    <button
                      className="remove-file"
                      onClick={() =>
                        setFiles((old) => old.filter((_, i) => i !== index))
                      }
                      aria-label={`Remove ${file.name}`}
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {message && (
              <div
                className={
                  message.startsWith("Your file")
                    ? "notice success"
                    : "notice error"
                }
              >
                {message}
              </div>
            )}
            <button
              className="convert-button"
              disabled={!files.length || busy}
              onClick={convert}
            >
              {busy ? "Converting…" : "Convert files"} <ArrowRight size={18} />
            </button>
            <p className="under-button">
              No sign-up required <span>·</span> Your files are processed
              locally
            </p>
          </div>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <div>
              <div className="section-kicker">BUILT FOR EVERYDAY FILES</div>
              <h2>Small tools. Big help.</h2>
            </div>
            <span>More tools coming soon</span>
          </div>
          <div className="tool-grid">
            {tools.map((tool) => (
              <button
                className="tool-card"
                key={tool.id}
                onClick={() => {
                  chooseTool(tool.id);
                  window.scrollTo({ top: 360, behavior: "smooth" });
                }}
              >
                <span className="tool-card-icon">
                  <tool.icon size={20} />
                </span>
                <span className="tool-card-title">{tool.title}</span>
                <span className="tool-card-detail">{tool.detail}</span>
                <ArrowRight className="card-arrow" size={17} />
              </button>
            ))}
          </div>
        </section>

        <section className="benefits" id="how-it-works">
          <div className="benefit">
            <span className="benefit-icon">
              <Zap size={20} />
            </span>
            <h3>Simple by design</h3>
            <p>
              Choose a tool, add your file and get your result. No confusing
              workflow.
            </p>
          </div>
          <div className="benefit" id="privacy">
            <span className="benefit-icon">
              <ShieldCheck size={20} />
            </span>
            <h3>Your files stay yours</h3>
            <p>
              Supported conversions happen in your browser. Files aren't
              uploaded to a DocSwitch server.
            </p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">
              <CheckCircle2 size={20} />
            </span>
            <h3>Free for everyone</h3>
            <p>
              Useful document tools should be accessible. No account or
              subscription needed.
            </p>
          </div>
        </section>
        
      
        <div className="ad-slot">
          <span>ADVERTISEMENT</span>
          <div id="docswitch-banner-ad"></div>
        </div>
      </main>
      <footer>
        <a className="brand footer-brand" href="#home">
          <span className="brand-mark">
            <FileText size={18} />
          </span>
          <span>
            doc<span>switch</span>
          </span>
        </a>
        <p>Useful file tools, without the fuss.</p>
        <span className="copyright">
          © {new Date().getFullYear()} DocSwitch
        </span>
      </footer>
    </div>
  );
}

export default App;
