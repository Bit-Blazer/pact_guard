import pdfToText from 'react-pdftotext'
import * as React from "react";

function docUpload() {
    function extractText(event: React.ChangeEvent<HTMLInputElement>): void {
        if (event.target.files && event.target.files[0]) {
            const file: File = event.target.files[0]
            console.log("Starting text extraction...")
            pdfToText(file)
                .then(text => console.log(text))
                .catch(error => console.error("Failed to extract text from pdf" + error))
        }
    }

    return (
        <input type={"file"} accept={"application/pdf"} onChange={(event) => extractText(event)}
               className="w-full grow border-2 rounded-lg" />
    )
}

export default docUpload
