export function moveTab(order, { draggedId, targetId, position }) {
    if (
        draggedId === targetId ||
        !order.includes(draggedId) ||
        !order.includes(targetId)
    ) {
        return order;
    }

    const withoutDragged = order.filter((id) => id !== draggedId);
    const targetIndex = withoutDragged.indexOf(targetId);
    const insertIndex = position === 'after' ? targetIndex + 1 : targetIndex;

    const result = [...withoutDragged];
    result.splice(insertIndex, 0, draggedId);
    return result;
}
