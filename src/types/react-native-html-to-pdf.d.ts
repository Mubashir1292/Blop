declare module 'react-native-html-to-pdf' {
    export interface Options {
        html: string;
        fileName?: string;
        base64?: boolean;
        directory?: string;
        height?: number;
        width?: number;
        padding?: number;
    }

    export interface Pdf {
        filePath: string;
        base64?: string;
    }

    export function convert(options: Options): Promise<Pdf>;

    // Some versions export default, some named. Declaring both for safety.
    const RNHTMLtoPDF: {
        convert(options: Options): Promise<Pdf>;
    };
    export default RNHTMLtoPDF;
}
