export function createElement(tag: string | ((props: any) => HTMLElement), props: { [x: string]: any } & { style?: CSSStyleDeclaration }, ...children: any[]) {
    if (typeof tag === "function") {
        return tag(props);
    }

    const element = document.createElement(tag);

    for (const name in props) {
        if (name === 'style' && typeof props[name] === 'object') {
            const styleObj = props[name];
            for (const styleProp in styleObj) {
                const cssProperty = styleProp.replace(/([A-Z])/g, '-$1').toLowerCase();
                element.style.setProperty(cssProperty, styleObj[styleProp]);
            }
        } else if (name.startsWith("on")) {
            element.addEventListener(name.substring(2).toLowerCase(), (e) => props[name](e));
        } else if (name == "ref") {
            props["ref"](element);
        } else {
            element.setAttribute(name, props[name]);
        }
    }

    children.flat().forEach((child) => {
        if (typeof child === "string") {
            element.appendChild(document.createTextNode(child));
        } else if (child != undefined) {
            element.appendChild(child);
        }
    });

    return element;
}