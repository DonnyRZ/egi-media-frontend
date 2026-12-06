interface TopicActivation { navigationActive?: boolean; navigation_active?: boolean; }
/** Missing activation metadata must never make an inactive choice selectable. */
export function isTopicActive(topic: TopicActivation) {
  return (topic.navigationActive ?? topic.navigation_active) === true;
}
