const AUDIT_SERVICE_URL = process.env.AUDIT_SERVICE_URL || 'http://localhost:3004';
export const sendAuditEvent = async (event) => {
    try {
        const response = await fetch(`${AUDIT_SERVICE_URL}/api/audit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-audit-service-secret': process.env.AUDIT_SERVICE_SECRET || '',
            },
            body: JSON.stringify(event),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            console.error(`Audit Service returned HTTP ${response.status}`);
        }
    }
    catch (error) {
        console.error('Failed to send audit event:', error);
    }
};
