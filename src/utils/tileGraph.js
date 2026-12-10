export function gridTileId(row, col) {
    return `r${row}c${col}`
}

export function getCenterTileId(overlay) {
    if (overlay?.type === 'radial') return 'ring0'

    const cols = overlay?.grid?.cols ?? 10
    const rows = overlay?.grid?.rows ?? 10
    return gridTileId(Math.floor(rows / 2), Math.floor(cols / 2))
}
