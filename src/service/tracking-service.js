const BOOT_TIME = new Date().toISOString();

export const requestLogs = [];

export const addLog = log => {
    requestLogs.push(log);
};

export const getStats = () => {
    const totalRequests = requestLogs.length;
    const breakdown = requestLogs.reduce((acc, log) => {
        if (!acc[log.endpointAccess]) {
            acc[log.endpointAccess] = {};
        }
        if (!acc[log.endpointAccess][log.requestMethod]) {
            acc[log.endpointAccess][log.requestMethod] = 0;
        }
        acc[log.endpointAccess][log.requestMethod]++;
        return acc;
    }, {});

    // Average, min, max response times per endpoint
    const responseTimesGrouped = requestLogs.reduce((acc, log) => {
        if (!acc[log.endpointAccess]) {
            acc[log.endpointAccess] = [];
        }
        acc[log.endpointAccess].push(log.responseTime);
        return acc;
    }, {});

    const responseTimesStats = Object.keys(responseTimesGrouped).reduce(
        (acc, endpoint) => {
            const times = responseTimesGrouped[endpoint];
            const min = Math.min(...times);
            const max = Math.max(...times);
            const avg =
                times.reduce((sum, time) => sum + time, 0) / times.length;

            acc[endpoint] = { avg, max, min };
            return acc;
        },
        {},
    );

    // Count of returned status codes
    const statusCodes = requestLogs.reduce((acc, log) => {
        const code = String(log.statusCode);
        acc[code] = (acc[code] || 0) + 1;
        return acc;
    }, {});

    // Most popular endpoint
    let mostPopularEndpoint = null;
    let maxRequests = 0;

    const endpointCounts = Object.keys(breakdown).reduce((acc, endpoint) => {
        const totalForEndpoint = Object.values(breakdown[endpoint]).reduce(
            (sum, count) => sum + count,
            0,
        );
        acc[endpoint] = totalForEndpoint;

        if (totalForEndpoint > maxRequests) {
            maxRequests = totalForEndpoint;
            mostPopularEndpoint = endpoint;
        }
        return acc;
    }, {});

    return {
        bootTime: BOOT_TIME,
        endpointCounts,
        popularEndpoints: {
            mostPopular: mostPopularEndpoint,
            requestCount: maxRequests,
        },
        requests: {
            breakdown,
            totalRequests,
        },
        responseTimes: responseTimesStats,
        statusCodes,
    };
};
