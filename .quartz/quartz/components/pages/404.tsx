import { i18n } from "../../i18n"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "../types"

const NotFound: QuartzComponent = ({ cfg, ctx }: QuartzComponentProps) => {
  const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
  const baseDir = ctx.argv.serve ? "/" : url.pathname

  return (
    <article class="popover-hint">
      <h1>404</h1>
      <p>{i18n(cfg.locale).pages.error.notFound}</p>
      <a href={baseDir}>{i18n(cfg.locale).pages.error.home}</a>
      <script
        dangerouslySetInnerHTML={{
          __html: `
          (function() {
            var basePath = document.body.dataset.basepath || "";
            if (basePath.length > 1 && basePath.endsWith("/")) {
              basePath = basePath.slice(0, -1);
            }
            var pathname = window.location.pathname;
            var hasBasePrefix =
              basePath.length > 0 &&
              (pathname.toLowerCase() === basePath.toLowerCase() ||
                pathname.toLowerCase().startsWith(basePath.toLowerCase() + "/"));
            var relPath = hasBasePrefix ? pathname.slice(basePath.length) : pathname;
            if (relPath.startsWith("/")) {
              relPath = relPath.slice(1);
            }
            var lowerRel = relPath.toLowerCase();
            if (lowerRel === "search" || lowerRel.startsWith("search/")) {
              var article = document.querySelector("article.popover-hint");
              if (article) article.style.visibility = "hidden";
              var rawQuery = relPath.length > 6 ? relPath.slice(7).replace(/\\/+$/, "") : "";
              var query = "";
              if (rawQuery) {
                try {
                  query = decodeURIComponent(rawQuery.replace(/\\+/g, " "));
                } catch (e) {
                  query = rawQuery;
                }
              } else {
                var sp = new URLSearchParams(window.location.search);
                query = sp.get("q") || sp.get("search") || "";
                if (!query && window.location.hash) {
                  try {
                    query = decodeURIComponent(window.location.hash);
                  } catch (e) {
                    query = window.location.hash;
                  }
                }
              }
              var prefix = hasBasePrefix ? basePath : "";
              var target = prefix + "/?q=" + encodeURIComponent(query);
              window.location.replace(target);
              return;
            }

            if (typeof fetchData !== "undefined") {
              fetchData.then(function(index) {
                var cleanPath = relPath;
                if (cleanPath.endsWith("/")) {
                  cleanPath = cleanPath.slice(0, -1);
                }
                if (cleanPath.endsWith(".html")) {
                  cleanPath = cleanPath.slice(0, -5);
                }
                if (cleanPath.endsWith("/index")) {
                  cleanPath = cleanPath.slice(0, -6);
                }
                var lowered = cleanPath.toLowerCase();
                if (lowered !== cleanPath && index[lowered] != null) {
                  var prefix = hasBasePrefix ? basePath : "";
                  var target = prefix + (prefix.endsWith("/") ? "" : "/") + lowered;
                  window.location.replace(target);
                }
              });
            }
          })();
          `,
        }}
      />
    </article>
  )
}

export default (() => NotFound) satisfies QuartzComponentConstructor
