/* English policy pages: opened inside checkout (?embed=1) they drop their own header and footer */
(function () { if (/[?&]embed=1/.test(location.search)) document.body.classList.add('embed'); })();
