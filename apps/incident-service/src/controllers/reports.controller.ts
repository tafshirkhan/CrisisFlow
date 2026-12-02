
import type { FastifyReply, FastifyRequest } from 'fastify';
import { getReportsAnalytics } from '../services/reports.service.js';

interface ReportsQuery {
  startDate?: string;
  endDate?: string;
}

export const getReportsAnalyticsHandler = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    const { startDate, endDate } = request.query as ReportsQuery;

    if (!startDate || !endDate) {
      return reply.code(400).send({
        message: 'Both startDate and endDate are required.',
      });
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
      !datePattern.test(startDate) ||
      !datePattern.test(endDate) ||
      Number.isNaN(Date.parse(`${startDate}T00:00:00Z`)) ||
      Number.isNaN(Date.parse(`${endDate}T00:00:00Z`)) ||
      new Date(`${startDate}T00:00:00Z`).toISOString().slice(0, 10) !== startDate ||
      new Date(`${endDate}T00:00:00Z`).toISOString().slice(0, 10) !== endDate
    ) {
      return reply.code(400).send({
        message: 'Dates must use the valid YYYY-MM-DD format.',
      });
    }

    if (startDate > endDate) {
      return reply.code(400).send({
        message: 'startDate cannot be later than endDate.',
      });
    }

    const analytics = await getReportsAnalytics({
      startDate,
      endDate,
    });

    return reply.code(200).send({
      message: 'Reports analytics retrieved successfully.',
      data: analytics,
    });
  } catch (error) {
    console.error('REPORTS ANALYTICS ERROR:', error);

request.log.error(
  { err: error },
  'Failed to retrieve reports analytics',
);

    return reply.code(500).send({
      message: 'Unable to retrieve reports analytics.',
    });
  }
};
