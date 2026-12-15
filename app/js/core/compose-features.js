/** Attach feature methods without changing class descriptors or public APIs. */
export function composeFeatures(target, feature) {
    const descriptors = Object.getOwnPropertyDescriptors(feature.prototype);
    delete descriptors.constructor;
    for (const name of Object.keys(descriptors)) {
        if (Object.prototype.hasOwnProperty.call(target.prototype, name)) {
            throw new Error(`Método duplicado em ${target.name}: ${name}`);
        }
    }
    Object.defineProperties(target.prototype, descriptors);
}
