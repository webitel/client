export const isHttpsUrl = (url?: string): url is string =>
	!!url && URL.canParse(url) && new URL(url).protocol === 'https:';
