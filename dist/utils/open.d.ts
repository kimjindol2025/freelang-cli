/**
 * URL/파일을 기본 애플리케이션으로 열기 (open 패키지 대체)
 * 지원 플랫폼: Windows, macOS, Linux
 */
export interface OpenOptions {
    wait?: boolean;
    app?: string | string[];
    allowNonExistent?: boolean;
}
/**
 * 파일 또는 URL을 기본 애플리케이션으로 열기
 */
export declare function open(target: string, options?: OpenOptions): Promise<void>;
/**
 * 브라우저에서 URL 열기 (편의 함수)
 */
export declare function openBrowser(url: string): Promise<void>;
declare const _default: {
    open: typeof open;
    openBrowser: typeof openBrowser;
};
export default _default;
//# sourceMappingURL=open.d.ts.map