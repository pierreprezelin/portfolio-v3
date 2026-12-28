import adapter from "@sveltejs/adapter-cloudflare";
import { enhancedImages } from "@sveltejs/enhanced-img";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { anchors } from "@mdsvex/plugin-anchors";
import tailwindcss from "@tailwindcss/vite";
import { type MdsvexOptions, mdsvex } from "mdsvex";
import { createHighlighter } from "shiki";
import { defineConfig } from "vite";

const highlighter = await createHighlighter({
	themes: ["gruvbox-dark-medium"],
	langs: ["html", "js", "svelte", "ts", "yml"]
});

const highlightCode = (code: string, lang: string): string =>
	highlighter.codeToHtml(code, {
		lang: highlighter.getLoadedLanguages().includes(lang) ? lang : "text",
		theme: "gruvbox-dark-medium"
	});

const mdsvexOptions: MdsvexOptions = {
	extensions: [".svx", ".md"],
	highlight: (code, { lang, inline }) => (inline ? null : highlightCode(code, lang)),
	heading_ids: true,
	smart_punctuation: true,
	// prose.scss styles `img + em` captions, which a <picture> wrapper would break
	import_images: { enhanced: false },
	plugins: [anchors({ position: "prepend", attrs: { class: "icon-link" } })]
};

export default defineConfig({
	plugins: [
		mdsvex(mdsvexOptions),
		sveltekit({
			extensions: [".svelte", ".svx", ".md"],
			preprocess: [vitePreprocess()],
			adapter: adapter({
				config: undefined,
				platformProxy: {
					configPath: undefined,
					environment: undefined,
					persist: undefined
				},
				fallback: "plaintext",
				routes: { include: ["/*"], exclude: ["<all>"] }
			})
		}),
		enhancedImages(),
		tailwindcss(),
		paraglideVitePlugin({
			project: "./project.inlang",
			outdir: "./src/lib/paraglide",
			strategy: ["url", "cookie", "baseLocale"]
		})
	]
});
