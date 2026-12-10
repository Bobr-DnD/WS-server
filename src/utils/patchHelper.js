import { ValidationError } from './errors.js'

const PATH_PATTERN = /^\/([^/]+)$/
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/

function preserveSubdocumentIds(value) {
    if (!Array.isArray(value)) return value
    return value.map(entry => {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return entry
        if (typeof entry.id !== 'string' || !OBJECT_ID_PATTERN.test(entry.id)) return entry
        const { id, ...rest } = entry
        return { ...rest, _id: id }
    })
}

export function applyPatchOps(ops) {
    if (!Array.isArray(ops) || ops.length === 0) {
        throw new ValidationError('Patch must include at least one operation')
    }

    const result = {}

    for (const entry of ops) {
        const { op, path, value } = entry ?? {}

        if (op !== 'replace') {
            throw new ValidationError(`Unsupported patch operation: ${op}`)
        }

        const match = PATH_PATTERN.exec(path ?? '')
        if (!match) {
            throw new ValidationError(`Unsupported patch path: ${path}`)
        }

        result[match[1]] = preserveSubdocumentIds(value)
    }

    return result
}
