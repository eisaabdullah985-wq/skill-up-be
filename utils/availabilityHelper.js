const isSlotAvailable = (availability, scheduledAt) => {
    if (!availability || availability.length === 0) return true;

    const lessonDate = new Date(scheduledAt);
    
    const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const lessonDayStr = daysMap[lessonDate.getDay()]; // e.g., "Mon"
    
    const lessonHour = lessonDate.getHours();

    return availability.some(slot => {

        const parts = slot.split(' '); // ["Mon", "10-12"]
        if (parts.length < 2) return false;

        const slotDay = parts[0]; // "Mon"
        const timeRange = parts[1]; // "10-12"

        if (slotDay !== lessonDayStr) return false;

        const [start, end] = timeRange.split('-').map(Number);

        return lessonHour >= start && lessonHour < end;
    });
};

module.exports = { isSlotAvailable };