import './App.css'
import DocUpload from "./components/docUpload.tsx";
import GemmaLink from "./components/GemmaLink.tsx";

function App() {

    return (
        <main>
            <article className="flex bg-slate-700">
                <DocUpload/>
                <GemmaLink/>
            </article>
        </main>
    )
}

export default App
