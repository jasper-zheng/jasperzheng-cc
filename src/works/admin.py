from django.contrib import admin
from .models import Work, Url, Image, PortfolioLink, ContactLink, CV, Bio, FileTransfer, Icon, Article

# Register your models here.
@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    def formfield_for_dbfield(self, db_field, request, **kwargs):
        if db_field.name in ('title', 'summary'):
            kwargs['help_text'] = (
                'Use plain text or wrap a phrase in a doodle. Example: '
                '&lt;span data-doodle="circle" data-note="listen here!"&gt;sound&lt;/span&gt;. '
                'The data-note attribute is optional.'
            )
            if db_field.name == 'title':
                kwargs['help_text'] += f' The {db_field.max_length}-character limit includes markup.'
        return super().formfield_for_dbfield(db_field, request, **kwargs)


admin.site.register(Url)
admin.site.register(Image)
admin.site.register(PortfolioLink)
admin.site.register(ContactLink)
admin.site.register(CV)
admin.site.register(Bio)
admin.site.register(FileTransfer)
admin.site.register(Icon)
admin.site.register(Article)
