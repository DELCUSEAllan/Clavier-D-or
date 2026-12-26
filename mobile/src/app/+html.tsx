import {ScrollViewStyleReset, useServerDocumentContext} from 'expo-router/html';
import type {PropsWithChildren} from 'react';

export default function DocumentHtml({ children }: PropsWithChildren) {
    const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } =
        useServerDocumentContext();

    return (
        <html {...htmlAttributes} lang="fr">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <ScrollViewStyleReset />
                {headNodes}
            </head>
            <body {...bodyAttributes}>
                {children}
                {bodyNodes}
            </body>
        </html>
    );
}