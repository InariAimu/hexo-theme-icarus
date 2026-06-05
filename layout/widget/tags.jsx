const { Component } = require('inferno');
const { cacheComponent } = require('hexo-component-inferno/lib/util/cache');

function normalizeTag(tag, urlFor) {
    return {
        name: tag.name,
        count: tag.length,
        url: urlFor(tag.path)
    };
}

function sortTags(tags, orderBy) {
    const field = (orderBy || '-length').replace(/^-/, '');
    const descending = (orderBy || '-length').startsWith('-');

    return tags.sort((left, right) => {
        const leftValue = field === 'length' ? left.count : left[field];
        const rightValue = field === 'length' ? right.count : right[field];

        if (leftValue > rightValue) {
            return descending ? -1 : 1;
        }
        if (leftValue < rightValue) {
            return descending ? 1 : -1;
        }
        return left.name.localeCompare(right.name);
    });
}

class Tags extends Component {
    renderTag(tag, showCount) {
        return <div class="control">
            <a class="tags has-addons" href={tag.url}>
                <span class="tag">{tag.name}</span>
                {showCount ? <span class="tag">{tag.count}</span> : null}
            </a>
        </div>;
    }

    renderTagGroup(tags, showCount) {
        return <div class="field is-grouped is-grouped-multiline">
            {tags.map(tag => this.renderTag(tag, showCount))}
        </div>;
    }

    render() {
        const { title, tags, showCount, visibleCount } = this.props;
        const visibleTags = visibleCount ? tags.slice(0, visibleCount) : tags;
        const hiddenTags = visibleCount ? tags.slice(visibleCount) : [];

        return <div class="card widget" data-type="tags">
            <div class="card-content">
                <div class="menu">
                    <h3 class="menu-label">{title}</h3>
                    {this.renderTagGroup(visibleTags, showCount)}
                    {hiddenTags.length ? <details class="tag-widget-extra">
                        <summary>
                            <span>More tags</span>
                            <span class="tag-widget-extra-count">{hiddenTags.length}</span>
                        </summary>
                        {this.renderTagGroup(hiddenTags, showCount)}
                    </details> : null}
                </div>
            </div>
        </div>;
    }
}

Tags.Cacheable = cacheComponent(Tags, 'widget.tags', props => {
    const {
        helper,
        widget = {}
    } = props;
    const {
        order_by = '-length',
        amount,
        show_count = true,
        visible_count = 12
    } = widget;
    let tags = props.tags || props.site.tags;

    if (!tags || !tags.length) {
        return null;
    }

    tags = tags
        .filter(tag => tag.length)
        .map(tag => normalizeTag(tag, helper.url_for));

    tags = sortTags(tags, order_by);

    if (amount) {
        tags = tags.slice(0, amount);
    }

    return {
        title: helper._p('common.tag', Infinity),
        tags,
        showCount: show_count,
        visibleCount: Number(visible_count) > 0 ? Number(visible_count) : 0
    };
});

module.exports = Tags;
