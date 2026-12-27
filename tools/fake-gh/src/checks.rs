//! What CI said about one commit, in the shape `gh pr view --json statusCheckRollup` gives.

use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::pull_request::picked;

#[derive(Deserialize, Serialize)]
pub struct Checks {
    /// The one CI looked at: a commit pushed later has no check yet.
    pub commit: String,
    statuses: Vec<Status>,
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct Status {
    context: String,
    state: State,
    target_url: String,
    started_at: String,
    description: String,
}

/// In the order `gh` lists them.
#[derive(Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Deserialize, Serialize)]
#[serde(rename_all = "UPPERCASE")]
enum State {
    Failure,
    Success,
}

impl Checks {
    pub fn any_failed(&self) -> bool {
        self.statuses
            .iter()
            .any(|status| status.state == State::Failure)
    }

    fn failed_first(&self) -> impl Iterator<Item = &Status> {
        let mut statuses: Vec<&Status> = self.statuses.iter().collect();
        statuses.sort_by_key(|status| (status.state, &status.context));
        statuses.into_iter()
    }

    /// The `statusCheckRollup` of `gh pr view`.
    pub fn rolled_up(&self) -> Value {
        self.statuses.iter().map(Status::rolled_up).collect()
    }

    /// The fields `gh pr checks --json` names, comma-separated, for each check.
    pub fn listed(&self, fields: &str) -> Option<Value> {
        self.failed_first()
            .map(|status| status.listed(fields))
            .collect()
    }

    /// The lines `gh pr checks` prints away from a terminal.
    pub fn as_text(&self) -> String {
        self.failed_first().map(Status::as_text).collect()
    }
}

impl Status {
    fn rolled_up(&self) -> Value {
        json!({
            "__typename": "StatusContext",
            "context": self.context,
            "state": self.state,
            "targetUrl": self.target_url,
            "startedAt": self.started_at,
        })
    }

    fn listed(&self, fields: &str) -> Option<Value> {
        picked(fields, |field| match field {
            "name" => Some(json!(self.context)),
            "state" => Some(json!(self.state)),
            "bucket" => Some(json!(self.state.bucket())),
            "link" => Some(json!(self.target_url)),
            "description" => Some(json!(self.description)),
            // A status comes from outside GitHub Actions, so it names no workflow.
            "workflow" | "event" => Some(json!("")),
            // `gh` gives a status no duration, so it prints both ends as unset.
            "startedAt" | "completedAt" => Some(json!("0001-01-01T00:00:00Z")),
            _ => None,
        })
    }

    fn as_text(&self) -> String {
        format!(
            "{}\t{}\t0\t{}\t{}\n",
            self.context,
            self.state.bucket(),
            self.target_url,
            self.description
        )
    }
}

impl State {
    /// The word `gh` sorts a check under.
    fn bucket(self) -> &'static str {
        match self {
            State::Failure => "fail",
            State::Success => "pass",
        }
    }
}
