import type Message from "./Message";
import type User from "./User";
import type Client from "../Client";
import type { PollLayoutType } from "../Constants";
import type * as Types from "../types/namespaced";

export default class Poll {
    allowMultiselect: boolean;
    answers: Array<Types.Channels.PollAnswer>;
    client!: Client;
    expiry: Date;
    layoutType: PollLayoutType;
    message: Message;
    question: Types.Channels.PollQuestion;
    results: Types.Channels.PollResults;
    constructor(data: Types.Channels.RawPoll, client: Client, message: Message) {
        Object.defineProperty(this, "client", {
            value: client,
            enumerable: false,
            writable: false,
            configurable: false,
        });
        this.allowMultiselect = data.allow_multiselect;
        this.answers = data.answers.map(a => ({
            answerID: a.answer_id,
            pollMedia: a.poll_media,
        }));
        this.expiry = new Date(data.expiry);
        this.layoutType = data.layout_type;
        this.message = message;
        this.question = data.question;
        this.results = {
            answerCounts: [],
            isFinalized: false,
        };
        this.update(data);
    }

    /** The user that created this poll. */
    get creator(): User {
        return this.message.author;
    }

    protected update(data: Types.Channels.RawPoll): void {
        this.expiry = new Date(data.expiry);
        if (data.results) {
            const oldCounts = this.results.answerCounts;
            this.results = {
                answerCounts: data.results.answer_counts.map(a => ({
                    count: a.count,
                    id: a.id,
                    meVoted: a.me_voted,
                    users: oldCounts.find(old => old.id === a.id)?.users ?? [],
                })),
                isFinalized: data.results.is_finalized,
            };
        }

        // this makes working with this much easier as a developer. We still have systems in place to insert missing answerCounts, if needs be
        for (const answer of data.answers) {
            if (!this.results.answerCounts.some(a => a.id === answer.answer_id)) {
                this.results.answerCounts.push({
                    count: 0,
                    id: answer.answer_id,
                    meVoted: false,
                    users: [],
                });
            }
        }
    }

    /** End this poll now. */
    async expire(): Promise<void> {
        await this.client.rest.channels.expirePoll.call(this.client.rest.channels, this.message.channelID, this.message.id);
    }

    /**
     * Get the users that voted on a poll answer.
     * @param answerID The ID of the poll answer to get voters for.
     * @param options The options for getting the voters.
     */
    async getAnswerUsers(answerID: number, options?: Types.Channels.GetPollAnswerUsersOptions): Promise<Array<User>> {
        return this.client.rest.channels.getPollAnswerUsers.call(this.client.rest.channels, this.message.channelID, this.message.id, answerID, options);
    }

    toJSON(): Types.JSON.JSONPoll {
        return {
            allowMultiselect: this.allowMultiselect,
            answers: this.answers,
            expiry: this.expiry.getTime(),
            layoutType: this.layoutType,
            question: this.question,
            results: this.results,
        };
    }
}
