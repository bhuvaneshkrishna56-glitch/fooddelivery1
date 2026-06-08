import logging
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger('fooddelivery.security')


class SecurityHeadersMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = 'DENY'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response['Permissions-Policy'] = 'geolocation=(self), microphone=()'
        if not response.get('Strict-Transport-Security'):
            response['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        return response


class RequestLoggingMiddleware(MiddlewareMixin):
    def process_request(self, request):
        if request.path.startswith('/api/'):
            logger.info(
                'API Request: %s %s from %s',
                request.method,
                request.path,
                self._get_client_ip(request),
            )

    def _get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')


class InputSanitizationMiddleware(MiddlewareMixin):
    def process_request(self, request):
        if request.method in ('POST', 'PUT', 'PATCH') and request.content_type == 'application/json':
            pass
