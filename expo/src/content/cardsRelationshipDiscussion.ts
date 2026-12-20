import type { PartyCard } from '../models/CardModels';

// 112 authored situations, six distinct discussion lenses each. Append-only IDs.
// All characters are adults. Scenarios invite debate, not advice or stereotypes.
export const RELATIONSHIP_SITUATIONS = `
One partner wants daily messages; the other prefers space between conversations.
A woman earns more than her boyfriend, and he avoids discussing money.
A man wants to be a stay-at-home parent; his girlfriend fears others will judge them.
Two friends disagree about whether the man should pay on a first date.
A couple splits bills equally despite very different incomes.
Someone buys expensive gifts instead of apologizing after arguments.
A partner calls constant location sharing a sign of love.
Someone reads their partner's private messages while the partner is asleep.
A boyfriend likes an ex's photos but hides the contact from his girlfriend.
A girlfriend stays close to an ex who is also her business partner.
Someone wants their partner to stop having close friends of another gender.
A friend repeatedly flirts with someone who is already in a relationship.
A couple disagrees about whether flirting online counts as betrayal.
Someone keeps a dating profile active after agreeing to be exclusive.
Two people have been dating for months but never discussed exclusivity.
Someone wants a relationship label; the other person says labels ruin things.
A person asks for commitment but refuses to discuss a shared future.
Someone introduces a partner as just a friend without warning them.
A couple posts happy photos while hiding serious problems from each other.
One partner wants to post couple photos; the other values online privacy.
Someone announces a breakup online before telling their partner privately.
A partner shares screenshots of arguments with a group chat.
Someone discusses intimate relationship details with a friend without asking first.
A couple disagrees about using an AI chatbot to settle their arguments.
A partner secretly records an argument to prove what was said.
Someone asks a friend to test whether their partner would cheat.
A couple disagrees about attending a wedding where an ex will be present.
Someone invites an ex to a birthday party without telling their current partner.
A partner compares every disagreement to what their ex used to do.
Someone keeps letters from an old relationship in a private box.
A person expects their partner to reveal every detail of past relationships.
Two people disagree about whether past dating experience should affect trust.
A woman is criticized for dating casually while a man is praised for the same behavior.
A man cries during an argument and his girlfriend calls him weak.
A woman sets a firm boundary and is called difficult by her boyfriend's friends.
Someone says jealousy proves love even when it limits a partner's freedom.
A partner mistakes politeness toward a stranger for romantic interest.
Someone expects a partner to change clothing to prevent unwanted attention.
A boyfriend wants equal decision-making but expects his girlfriend to do the planning.
A girlfriend expects traditional courtship but equal control over every shared decision.
A couple wants equality but has never defined what equal effort means.
One partner notices every household task; the other waits to be asked.
Someone treats childcare as helping their partner rather than shared responsibility.
A couple shares chores equally but only one person remembers family birthdays.
One partner works longer hours and expects to do no housework.
A person quietly does extra chores and resents a partner who never notices.
A couple argues over whose career should take priority after a move.
Someone receives a dream job offer in another country while their partner wants to stay.
A partner gives up a promotion and later uses the sacrifice to win arguments.
Two people love each other but disagree about having children.
A couple disagrees about whether marriage is necessary for commitment.
Someone wants an expensive wedding while their partner wants financial security.
A family expects a couple to follow wedding traditions neither partner enjoys.
Parents dislike a partner because of their income rather than their behavior.
A couple from different religions disagrees about future family traditions.
Someone changes how they speak around their partner's family to avoid criticism.
A partner's parent criticizes the relationship and the partner stays silent.
A couple disagrees about how much financial help to give relatives.
Someone lends shared savings to a sibling without asking their partner.
A person hides debt because they fear being rejected by a new partner.
A couple disagrees about keeping separate bank accounts after marriage.
One partner tracks every shared expense while the other finds that unromantic.
A wealthy partner pays for everything and expects to make all the decisions.
Someone feels unable to leave a relationship because their partner pays the rent.
A partner asks for a prenuptial agreement and the other hears a lack of trust.
Someone calls their partner materialistic for wanting financial stability.
A couple disagrees about whether emotional support can balance unequal financial support.
A partner becomes distant after losing a job and refuses offers of help.
Someone is always available for friends but too tired for their partner.
A couple disagrees about spending holidays together versus with separate families.
One partner needs quiet after work; the other needs to talk immediately.
Someone gives the silent treatment instead of asking for a break from an argument.
A partner wants to solve every disagreement before sleeping; the other needs time.
Someone jokes about a partner's insecurity and says they are too sensitive.
A couple disagrees about whether teasing in public is affectionate or disrespectful.
One person apologizes quickly but repeatedly returns to the same hurtful behavior.
A partner accepts an apology but brings up the incident in every new argument.
Someone says they forgive a mistake but demands permanent access to private accounts.
A couple disagrees about whether trust can return after a hidden conversation.
A person ends a relationship by disappearing instead of having a difficult conversation.
Someone wants friendship immediately after a breakup; their ex needs distance.
A person starts dating a close friend's former partner without discussing it first.
Friends pressure someone to leave a relationship without hearing their perspective.
A friend stays neutral after witnessing disrespect in someone else's relationship.
Someone tells a friend their partner is cheating but has only heard a rumor.
A couple disagrees about whether friends should know about every argument.
A person keeps defending a friend who repeatedly cancels plans at the last minute.
Someone only contacts an old friend when they need a favor.
A friendship becomes awkward when one friend becomes much more successful.
Two friends have different budgets and always choose activities the richer one likes.
Someone shares a friend's secret because they believe it will help them.
A friend expects instant replies but takes days to answer other people's messages.
An adult child sets boundaries with a parent and is accused of being ungrateful.
Siblings disagree about who should care for an aging parent.
A family calls a person's decision to live alone selfish.
Someone feels responsible for keeping peace between relatives who keep arguing.
A group repeatedly invites one person only when someone else cancels.
A friend changes their opinions to fit in and gradually feels invisible.
Someone wants honest feedback but becomes defensive whenever a friend gives it.
Two people disagree strongly about politics but want to remain close.
A couple disagrees about whether different views on gender roles are a deal-breaker.
Someone says all men or all women behave badly after one painful breakup.
A person expects a partner to understand needs they have never expressed.
A couple has different ideas about how often affection should be shown.
Someone enjoys time alone but their partner interprets it as rejection.
A partner supports personal growth until it changes their shared routines.
Two people feel deep affection but no longer enjoy the same kind of life.
A couple considers taking a break but cannot agree on what the break permits.
Someone stays in a relationship mainly because their families get along.
A partner wants couples counseling; the other feels it means they have failed.
Someone thinks being right in an argument matters more than feeling understood.
A couple realizes their idea of romance came mostly from films and social media.
`.trim().split('\n');

// One practical question per situation, in the same append-only order.
export const PRACTICAL_QUESTIONS = `
This week — How can they stay in touch without pressure?
This week — How can they discuss spending without comparing salaries?
This week — How could they try this split of duties?
This week — How could a date ask about the bill beforehand?
This week — How could they split expenses differently?
This week — What could help after a fight instead of a gift?
This week — How can they check in without tracking each other?
This week — What rule should they set for using each other’s phones?
This week — What contact with an ex feels okay to both?
This week — How could she separate work from personal contact?
This week — How can they voice fears without choosing each other’s friends?
This week — How could the person being approached set a clear limit?
This week — What rule for chatting online would work for both?
This week — What should they do with their dating profiles?
This week — What question could reveal what each wants?
This week — What could they agree on without a label?
This week — What joint decision could clarify what commitment means?
This week — How should they introduce each other at the next party?
This week — How could they bring up one hidden problem?
This week — What rule could they try for posting photos together?
This week — How could the person who posted make amends?
This week — How could they keep arguments out of the group chat?
This week — Which details should stay private?
This week — What way of settling disputes would both accept?
This week — How could they check what they heard without recording?
This week — How could they discuss doubts instead of testing loyalty?
This week — What should they agree on before replying to the invitation?
This week — How could they discuss that invitation before the party?
This week — How can they argue without bringing up an ex?
This week — What keepsakes from earlier relationships could they agree to keep?
This week — Which questions about the past can either person decline to answer?
This week — What present behavior could help them judge trust?
This week — What would you say if you heard that double standard again?
This week — How could a partner respond to tears during a fight?
This week — What could her boyfriend say if his friends repeat that?
This week — How can someone express jealousy without imposing rules?
This week — How could they check whether that impression was right?
This week — How can they voice worries while respecting clothing choices?
This week — How should they split the planning?
This week — How could he take the lead on a date they plan together?
This week — How could they tell if both put in equal effort?
This week — Which task could each handle without reminders?
This week — How should they divide childcare?
This week — How could they share the job of remembering family events?
This week — How should work hours affect the chore split?
This week — How could they see how much housework each does?
This week — What information would help compare both career options?
This week — What option could they explore that considers both their wishes?
This week — How can they discuss the promotion without keeping score?
This week — What question could help each explain their choice about children?
This week — How could they show commitment through actions?
This week — How could they budget for both the wedding and savings?
This week — How should the couple tell the family their decision?
This week — What financial worry should they clarify with the parents?
This week — Which tradition could they try together to understand each other better?
This week — What could their partner do to help them feel at ease during a visit?
This week — How could they agree to respond to family criticism?
This week — How should they set a limit on financial help to relatives?
This week — What rule should apply to lending shared money?
This week — How could they bring up their debts?
This week — What method could they try for paying shared bills?
This week — Which expenses are worth tracking and which could they skip?
This week — Which decision should they make together regardless of who pays?
This week — What rent options could give them the freedom to decide?
This week — Which financial clause could reveal both concerns?
This week — How could they discuss money needs without labels?
This week — What support could each ask for to ease the pressure?
This week — How could someone offer help without adding pressure?
This week — How could they make time for friends and for each other?
This week — What holiday plan might suit both?
This week — How much time after work should go to quiet and how much to talking?
This week — How could they pause a fight and agree when to resume?
This week — When should they resume a late-night disagreement?
This week — How could they agree on topics that are off limits for jokes?
This week — What signal could they use in public when a joke hurts?
This week — What change would show genuine regret?
This week — How could they discuss the old hurt separately from new arguments?
This week — How could they rebuild trust without checking accounts?
This week — What small step could start rebuilding trust?
This week — How could the person who left make their decision clear?
This week — What contact feels right just after the breakup?
This week — How could they tell their friend about the new relationship?
This week — What should the friends ask to understand the person’s wishes?
This week — How could they help without deciding for their friend?
This week — How should they explain what they don’t know for sure?
This week — What limits should they set when asking friends for advice?
This week — How should the group confirm plans?
This week — How could they reconnect without asking for a favor?
This week — What could they do together to feel at ease again?
This week — How could they pick an outing both can afford?
This week — How could the friend who shared the secret regain trust?
This week — What response time could they both agree on?
This week — How could they show gratitude without giving up their boundary?
This week — How should the siblings share care duties?
This week — What plan could they suggest for staying in touch with family?
This week — How could they leave the dispute to the relatives involved?
This week — How could the group invite them without making them feel like a backup?
This week — What topic could they speak honestly about in the group?
This week — How could they hear each other out without arguing?
This week — What rule could they try for political debates?
This week — Which responsibility could they try sharing differently?
This week — How can they describe their experience without generalizing?
This week — How could each state one need directly?
This week — What gesture of affection would suit them both?
This week — How could they plan time alone and time together?
This week — What routine could they change to make room for the new goal?
This week — What activity could include both their interests?
This week — What contact should they agree on during the break?
This week — How could they find out what they want apart from family expectations?
This week — How could they explore counseling at a pace both accept?
This week — How could they check they understood each other during a disagreement?
This week — What could they do together based only on their own tastes?
`.trim().split('\n');

// Keys use the one-based situation and lens numbers in the card ID.
const specificQuestions: Record<string, string> = {
  "7-5": "Why might location sharing feel reassuring to one person and intrusive to the other?",
  "8-5": "What might they be worried about? How could they raise it without reading private messages?",
  "21-5": "How would it feel to find out that way? Why might someone post first?",
  "33-5": "Would people judge them differently if the roles were reversed? Why?",
  "34-5": "Why do some people see tears as weakness? How would you feel in his place?",
  "64-5": "Leaving may look easy from outside. What would worry you if you couldn’t afford rent?",
  "74-5": "How can the same remark feel funny to one person and humiliating to another?",
  "80-5": "Why might saying “I want to break up” be hard? How does being left in the dark feel?",
  "96-5": "As the family peacemaker, what would you expect from relatives? What do they expect from you?",
  "98-5": "How do others see this person? How would they like to be seen?",
  "102-1": "How could you take their hurt seriously without judging a whole group?",
  "102-2": "Where does venting end and unfair judgment begin?",
  "102-3": "What could you say to a friend to show you understand their pain?",
  "102-5": "How would you react to a friend saying that? Would hearing the breakup story change your view?",
  "102-6": "How might holding this belief six months later affect future relationships?",
  "109-5": "Why might family ties be enough for one person to stay? How might their partner feel hearing that?",
  "112-5": "Which expectations from movies seem realistic? Which could cause trouble?"
};

const questionsFor = (index: number) => [
  "What would be a fair decision here, and why?",
  "What behavior would you find unacceptable here, and why?",
  "What does each person here most need to hear?",
  PRACTICAL_QUESTIONS[index],
  "What was your first reaction? What might someone who disagrees say?",
  "If nobody talks about this, what problem could come up six months from now?",
];

export const RELATIONSHIP_DISCUSSION_CARDS: PartyCard[] = RELATIONSHIP_SITUATIONS.flatMap((situation, index) =>
  questionsFor(index).map((question, lens) => ({
    id: `relationships-20260907-${index + 1}-${lens + 1}`,
    category: 'talk' as PartyCard['category'],
    subtype: 'discussion' as PartyCard['subtype'],
    text: `${situation} ${specificQuestions[`${index + 1}-${lens + 1}`] ?? question}`,
    isSpicy: false,
  }))
);
