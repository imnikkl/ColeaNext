const CODE = `(function(){try{var t=localStorage.getItem('lemne_theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);document.documentElement.setAttribute('data-admin','');}catch(e){}})();`;

export default function ThemeBoot() {
  return (
    <script
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: CODE }}
      suppressHydrationWarning
    />
  );
}
